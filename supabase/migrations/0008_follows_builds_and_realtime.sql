-- ============================================================================
-- VibeRoom Migration 0008: Follows, User Builds, Stories & Prompt Library
-- ============================================================================

-- 1. Follower / Following Graph (Instagram-style profile counts & lists)
CREATE TABLE IF NOT EXISTS public.user_follows (
  follower_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id <> following_id)
);

-- 2. User Shipped Builds (Profile "Builds" tab)
CREATE TABLE IF NOT EXISTS public.user_builds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 120),
  summary TEXT NOT NULL CHECK (char_length(summary) BETWEEN 5 AND 600),
  live_url TEXT,
  repo_url TEXT,
  stack TEXT[] NOT NULL DEFAULT '{}',
  category TEXT NOT NULL DEFAULT 'SaaS',
  version_tag TEXT NOT NULL DEFAULT 'v1.0',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. 24-Hour Builder Stories
CREATE TABLE IF NOT EXISTS public.builder_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vibe_tag TEXT NOT NULL DEFAULT 'Live Build',
  headline TEXT NOT NULL CHECK (char_length(headline) BETWEEN 3 AND 200),
  snippet TEXT,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Categorized Prompt Workbench Library
CREATE TABLE IF NOT EXISTS public.prompt_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  tool_target TEXT NOT NULL DEFAULT 'Cursor / Claude Code',
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 140),
  description TEXT NOT NULL,
  template TEXT NOT NULL,
  upvotes INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.community_posts
  ADD COLUMN IF NOT EXISTS is_reel BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'SaaS',
  ADD COLUMN IF NOT EXISTS media_kind TEXT,
  ADD COLUMN IF NOT EXISTS media_url TEXT;

CREATE INDEX IF NOT EXISTS idx_user_follows_following ON public.user_follows (following_id);
CREATE INDEX IF NOT EXISTS idx_user_builds_user ON public.user_builds (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_builder_stories_active ON public.builder_stories (expires_at DESC);
CREATE INDEX IF NOT EXISTS idx_prompt_library_category ON public.prompt_library (category, upvotes DESC);

-- Enable RLS on all new tables
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_builds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.builder_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_library ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY user_follows_select_public ON public.user_follows
  FOR SELECT USING (TRUE);

CREATE POLICY user_follows_manage_own ON public.user_follows
  FOR ALL USING (follower_id = auth.uid()) WITH CHECK (follower_id = auth.uid());

CREATE POLICY user_builds_select_public ON public.user_builds
  FOR SELECT USING (TRUE);

CREATE POLICY user_builds_manage_own ON public.user_builds
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY builder_stories_select_active ON public.builder_stories
  FOR SELECT USING (expires_at > NOW());

CREATE POLICY builder_stories_manage_own ON public.builder_stories
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY prompt_library_select_public ON public.prompt_library
  FOR SELECT USING (TRUE);

CREATE POLICY prompt_library_insert_authed ON public.prompt_library
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND author_id = auth.uid());
