-- ============================================================================
-- VibeRoom Migration 0007: 7-Stage Profile Onboarding MCQ Fields
-- ============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS building_focus TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS room_intent TEXT NOT NULL DEFAULT 'find_partners';
