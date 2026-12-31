-- Phase 8: Multi-user Telegram preferences and strict 1-to-1 chat link uniqueness
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS telegram_daily_brief boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS telegram_revision_nudge boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS telegram_weekly_audit boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS telegram_preferred_hour integer NOT NULL DEFAULT 7
    CHECK (telegram_preferred_hour >= 0 AND telegram_preferred_hour <= 23);

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_telegram_chat_id_unique
  ON public.profiles (telegram_chat_id)
  WHERE telegram_chat_id IS NOT NULL;
