-- ============================================================================
-- VibeRoom Migration 0006: Rich Builder Profiles, Onboarding & Post Proposals
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE vibe_frequency_type AS ENUM ('daily', 'few_times_week', 'weekends', 'exploring');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE builder_experience_type AS ENUM ('exploring', 'side_projects', 'pro_engineer', 'founder');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Extend public.profiles with structured onboarding & vibe-coding telemetry
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS vibe_frequency vibe_frequency_type NOT NULL DEFAULT 'exploring',
  ADD COLUMN IF NOT EXISTS primary_tools TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS experience_level builder_experience_type NOT NULL DEFAULT 'side_projects',
  ADD COLUMN IF NOT EXISTS building_goal TEXT NOT NULL DEFAULT '' CHECK (char_length(building_goal) <= 280),
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE;

-- Community Post Idea / Help Proposals (separate from plain comments)
CREATE TABLE IF NOT EXISTS public.community_post_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 140),
  proposal_body TEXT NOT NULL CHECK (char_length(proposal_body) BETWEEN 5 AND 3000),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'adopted', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_post_proposals_post
  ON public.community_post_proposals (post_id, created_at DESC);

ALTER TABLE public.community_post_proposals ENABLE ROW LEVEL SECURITY;

CREATE POLICY community_post_proposals_select_public ON public.community_post_proposals
  FOR SELECT USING (TRUE);

CREATE POLICY community_post_proposals_insert_authed ON public.community_post_proposals
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND author_id = auth.uid());

CREATE POLICY community_post_proposals_update_post_author ON public.community_post_proposals
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.community_posts cp
      WHERE cp.id = post_id AND cp.author_id = auth.uid()
    )
  );
