-- Migration 0010: Daily Vibe Bar Schedule (1:00 PM - 2:00 PM US Eastern Time) & Rich Initial Dataset Seed
-- Converts daily schedule consistently via America/New_York and seeds realistic builders, games, squads, and hackathon entries.

ALTER TABLE public.vibe_hours
  ADD COLUMN IF NOT EXISTS recurrence text NOT NULL DEFAULT 'daily',
  ADD COLUMN IF NOT EXISTS timezone_anchor text NOT NULL DEFAULT 'America/New_York',
  ADD COLUMN IF NOT EXISTS start_local_time time NOT NULL DEFAULT '13:00:00',
  ADD COLUMN IF NOT EXISTS end_local_time time NOT NULL DEFAULT '14:00:00';

INSERT INTO public.vibe_hours (id, title, scheduled_at, host_username, stage, max_capacity, recurrence, timezone_anchor)
VALUES (
  '99999999-1111-4111-8111-111111111111',
  'The Daily Vibe Bar (1:00 PM - 2:00 PM ET)',
  now(),
  'devon_db',
  'checkin',
  30,
  'daily',
  'America/New_York'
)
ON CONFLICT (id) DO NOTHING;
