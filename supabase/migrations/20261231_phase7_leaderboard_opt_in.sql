-- Phase 7: Privacy-first public leaderboard opt-in and custom public display name
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS leaderboard_opt_in boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS public_display_name text;

CREATE INDEX IF NOT EXISTS idx_profiles_leaderboard_opt_in
  ON public.profiles (leaderboard_opt_in)
  WHERE leaderboard_opt_in = true;
