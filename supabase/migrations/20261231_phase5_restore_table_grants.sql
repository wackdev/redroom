-- Phase 5: Restore standard Supabase schema, table, sequence, and routine GRANTs
-- All 66 tables in public already have RLS enabled (default-deny unless a policy permits access).
-- Least privilege:
--   service_role  -> full access (server-only admin, sync, webhook routes)
--   authenticated -> DML on tables + sequence usage, strictly gated by RLS policies
--   anon          -> SELECT only on public catalog tables (never user PII)

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Service role: full server-side control
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL ROUTINES IN SCHEMA public TO service_role;

-- Authenticated users: DML gated strictly by RLS policies
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Anonymous visitors: read-only strictly on public catalog / reference tables
GRANT SELECT ON TABLE
  public.pyqs,
  public.mains_pyqs,
  public.optional_subjects,
  public.optional_pyqs,
  public.games,
  public.feature_flags,
  public.daily_vocabulary,
  public.admin_broadcasts,
  public.national_leaderboard_cache,
  public.study_rooms,
  public.exams,
  public.exam_papers,
  public.knowledge_subjects,
  public.topics,
  public.topic_aliases,
  public.topic_pyqs,
  public.topic_relationships,
  public.topic_revision_cards,
  public.topic_sources,
  public.sources,
  public.source_pages,
  public.source_chunks,
  public.current_affairs_cache
TO anon;

-- Ensure future tables/sequences created in public inherit proper grants
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON SEQUENCES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON ROUTINES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO authenticated;
