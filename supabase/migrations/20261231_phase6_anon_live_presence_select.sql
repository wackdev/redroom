-- Phase 6: Match anon SELECT grant to existing public RLS policy on live_presence
GRANT SELECT ON TABLE public.live_presence TO anon;
