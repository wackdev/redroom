-- ============================================================================
-- WHYNOTUPSC / REDROOM — PHASE 1 RLS SECURITY & PERFORMANCE HARDENING
-- Compatible with Supabase Postgres Free Tier (500 MB) & Postgres 15+
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Lock down admin_broadcasts & live_presence (remove FOR ALL USING (true))
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admin can manage broadcasts" ON public.admin_broadcasts;
DROP POLICY IF EXISTS "Public can view broadcasts" ON public.admin_broadcasts;
CREATE POLICY "Public can view broadcasts"
  ON public.admin_broadcasts
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Note: Writes to admin_broadcasts occur strictly via server-side service_role APIs.

DROP POLICY IF EXISTS "Anyone can upsert presence" ON public.live_presence;
DROP POLICY IF EXISTS "Public can view presence" ON public.live_presence;
CREATE POLICY "Public can view presence"
  ON public.live_presence
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Note: Writes to live_presence occur strictly via server-side service_role APIs
-- (or migrate to ephemeral Supabase Realtime Presence channels for 0 DB writes).

-- ----------------------------------------------------------------------------
-- 2. Harden SECURITY DEFINER trigger function in public schema
-- ----------------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. Tighten profiles RLS: TO authenticated, (select auth.uid()), WITH CHECK
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

-- ----------------------------------------------------------------------------
-- 4. Tighten user-owned tables: TO authenticated, (select auth.uid()), WITH CHECK
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
  uid_type TEXT;
  predicate TEXT;
  user_tables TEXT[] := ARRAY[
    'study_plans',
    'study_tasks',
    'focus_sessions',
    'user_pyq_progress',
    'pyq_attempts',
    'pyq_mistakes',
    'mains_answers',
    'mains_evaluations',
    'test_results',
    'syllabus_progress',
    'revision_items',
    'notes',
    'current_affairs_bookmarks',
    'daf_profiles',
    'interview_transcripts',
    'game_sessions',
    'game_scores',
    'push_subscriptions',
    'user_notifications',
    'weekly_reports',
    'sync_audit_logs',
    'optional_progress',
    'optional_answers',
    'answer_writing_sessions',
    'newspaper_clips',
    'newspaper_reading_log',
    'study_room_members',
    'study_room_messages',
    'study_room_daily_logs',
    'voice_notes'
  ];
BEGIN
  FOREACH tbl IN ARRAY user_tables LOOP
    SELECT data_type INTO uid_type
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = tbl AND column_name = 'user_id';

    IF uid_type IS NULL THEN
      CONTINUE;
    END IF;

    IF uid_type = 'uuid' THEN
      predicate := '(select auth.uid()) = user_id';
    ELSE
      predicate := '(select auth.uid())::text = user_id';
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS "%s_select" ON public.%I', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "%s_insert" ON public.%I', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "%s_update" ON public.%I', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "%s_delete" ON public.%I', tbl, tbl);

    EXECUTE format('CREATE POLICY "%s_select" ON public.%I FOR SELECT TO authenticated USING (%s)', tbl, tbl, predicate);
    EXECUTE format('CREATE POLICY "%s_insert" ON public.%I FOR INSERT TO authenticated WITH CHECK (%s)', tbl, tbl, predicate);
    EXECUTE format('CREATE POLICY "%s_update" ON public.%I FOR UPDATE TO authenticated USING (%s) WITH CHECK (%s)', tbl, tbl, predicate, predicate);
    EXECUTE format('CREATE POLICY "%s_delete" ON public.%I FOR DELETE TO authenticated USING (%s)', tbl, tbl, predicate);
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 5. Lock down user_roles so users can only read their own role
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can read own role" ON public.user_roles;
CREATE POLICY "Users can read own role"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 6. Free-tier performance & retention indexes
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);
CREATE INDEX IF NOT EXISTS idx_sync_audit_logs_processed_at ON public.sync_audit_logs(server_processed_at DESC);
CREATE INDEX IF NOT EXISTS idx_knowledge_search_logs_created_at ON public.knowledge_search_logs(created_at DESC);

-- Helper to prune ephemeral telemetry and stay well inside Supabase Free 500 MB limit
CREATE OR REPLACE FUNCTION public.prune_ephemeral_telemetry()
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  DELETE FROM public.live_presence WHERE last_seen_at < now() - interval '15 minutes';
  DELETE FROM public.sync_audit_logs WHERE server_processed_at < now() - interval '30 days';
  DELETE FROM public.activity_events WHERE created_at < now() - interval '30 days';
  DELETE FROM public.knowledge_search_logs WHERE created_at < now() - interval '30 days';
END;
$$;

REVOKE EXECUTE ON FUNCTION public.prune_ephemeral_telemetry() FROM PUBLIC, anon, authenticated;
