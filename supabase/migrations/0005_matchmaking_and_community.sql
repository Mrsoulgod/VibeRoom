-- ============================================================================
-- VibeRoom Migration 0005: 1-on-1 Matchmaking, Community Posts & Craft Lab
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE post_kind AS ENUM ('idea', 'problem', 'update', 'link');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE match_vibe AS ENUM ('building', 'stuck', 'brainstorm', 'roast_ux');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. Matchmaking Queue (1-on-1 Online Players)
CREATE TABLE IF NOT EXISTS public.match_queue (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  vibe match_vibe NOT NULL DEFAULT 'building',
  stack_tags TEXT[] NOT NULL DEFAULT '{}',
  topic TEXT NOT NULL DEFAULT '' CHECK (char_length(topic) <= 240),
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'matched', 'cancelled')),
  matched_room_id UUID,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '5 minutes')
);

-- 2. 1-on-1 Match Rooms
CREATE TABLE IF NOT EXISTS public.match_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_a UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  player_b UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  shared_stack TEXT[] NOT NULL DEFAULT '{}',
  compatibility_score INT NOT NULL DEFAULT 85 CHECK (compatibility_score BETWEEN 1 AND 100),
  sprint_duration_sec INT NOT NULL DEFAULT 900,
  sprint_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  active_challenge TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'ended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (player_a <> player_b)
);

-- 3. 1-on-1 Match Room Messages & Prompt Swaps
CREATE TABLE IF NOT EXISTS public.match_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.match_rooms(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'chat' CHECK (kind IN ('chat', 'prompt_swap', 'challenge', 'checkpoint')),
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Community Social Feed Posts (Problems, Ideas, Build Updates, Links)
CREATE TABLE IF NOT EXISTS public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  kind post_kind NOT NULL DEFAULT 'update',
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 160),
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 3 AND 5000),
  external_url TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(tags) <= 10),
  upvotes_count INT NOT NULL DEFAULT 0,
  comments_count INT NOT NULL DEFAULT 0,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.community_post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.community_post_comments(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.community_post_votes (
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id)
);

-- 5. Craft Lab Completions (XP & Drills)
CREATE TABLE IF NOT EXISTS public.craft_completions (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  drill_id TEXT NOT NULL,
  xp_awarded INT NOT NULL DEFAULT 25,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, drill_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_community_posts_created ON public.community_posts (created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_community_posts_tags ON public.community_posts USING GIN (tags);
CREATE INDEX IF NOT EXISTS idx_match_messages_room ON public.match_messages (room_id, created_at ASC);

-- Enable RLS on all new tables (Deny by Default)
ALTER TABLE public.match_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_post_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.craft_completions ENABLE ROW LEVEL SECURITY;

-- Policies: Match Queue & Match Rooms (only participants see their room/messages)
CREATE POLICY match_queue_own ON public.match_queue
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY match_rooms_participants ON public.match_rooms
  FOR SELECT USING (player_a = auth.uid() OR player_b = auth.uid());

CREATE POLICY match_rooms_update_participants ON public.match_rooms
  FOR UPDATE USING (player_a = auth.uid() OR player_b = auth.uid());

CREATE POLICY match_messages_select_participants ON public.match_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.match_rooms mr
      WHERE mr.id = room_id AND (mr.player_a = auth.uid() OR mr.player_b = auth.uid())
    )
  );

CREATE POLICY match_messages_insert_participants ON public.match_messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.match_rooms mr
      WHERE mr.id = room_id AND (mr.player_a = auth.uid() OR mr.player_b = auth.uid())
    )
  );

-- Policies: Community Posts (guest read, authed write, owner edit/soft-delete)
CREATE POLICY community_posts_select_public ON public.community_posts
  FOR SELECT USING (deleted_at IS NULL);

CREATE POLICY community_posts_insert_authed ON public.community_posts
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND author_id = auth.uid());

CREATE POLICY community_posts_update_own ON public.community_posts
  FOR UPDATE USING (author_id = auth.uid() OR public.is_moderator());

CREATE POLICY community_post_comments_select ON public.community_post_comments
  FOR SELECT USING (deleted_at IS NULL);

CREATE POLICY community_post_comments_insert ON public.community_post_comments
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND author_id = auth.uid());

CREATE POLICY community_post_votes_select ON public.community_post_votes
  FOR SELECT USING (TRUE);

CREATE POLICY community_post_votes_manage_own ON public.community_post_votes
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY craft_completions_own ON public.craft_completions
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Atomic 1-on-1 Matchmaking RPC (SKIP LOCKED prevents double matching)
CREATE OR REPLACE FUNCTION public.join_and_match_player(
  p_vibe match_vibe DEFAULT 'building',
  p_stack_tags TEXT[] DEFAULT '{}',
  p_topic TEXT DEFAULT ''
)
RETURNS TABLE (
  room_id UUID,
  partner_id UUID,
  compatibility_score INT,
  status TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_me UUID := auth.uid();
  v_partner public.match_queue%ROWTYPE;
  v_room_id UUID;
  v_overlap INT := 0;
  v_score INT := 80;
BEGIN
  IF v_me IS NULL THEN
    RAISE EXCEPTION 'Authentication required to enter 1-on-1 matchmaking';
  END IF;

  -- Clean stale queue entries
  DELETE FROM public.match_queue WHERE expires_at < NOW();

  -- Look for an online waiting partner preferring stack overlap
  SELECT * INTO v_partner
  FROM public.match_queue mq
  WHERE mq.user_id <> v_me
    AND mq.status = 'waiting'
    AND mq.expires_at > NOW()
  ORDER BY
    cardinality(ARRAY(SELECT unnest(mq.stack_tags) INTERSECT SELECT unnest(p_stack_tags))) DESC,
    (mq.vibe = p_vibe) DESC,
    mq.joined_at ASC
  LIMIT 1
  FOR UPDATE SKIP LOCKED;

  IF FOUND THEN
    SELECT cardinality(ARRAY(SELECT unnest(v_partner.stack_tags) INTERSECT SELECT unnest(p_stack_tags)))
    INTO v_overlap;
    v_score := LEAST(99, 72 + (v_overlap * 9) + CASE WHEN v_partner.vibe = p_vibe THEN 8 ELSE 0 END);

    INSERT INTO public.match_rooms (player_a, player_b, shared_stack, compatibility_score)
    VALUES (
      v_partner.user_id,
      v_me,
      ARRAY(SELECT DISTINCT unnest(v_partner.stack_tags || p_stack_tags)),
      v_score
    )
    RETURNING id INTO v_room_id;

    UPDATE public.match_queue
    SET status = 'matched', matched_room_id = v_room_id
    WHERE user_id = v_partner.user_id;

    INSERT INTO public.match_queue (user_id, vibe, stack_tags, topic, status, matched_room_id)
    VALUES (v_me, p_vibe, p_stack_tags, p_topic, 'matched', v_room_id)
    ON CONFLICT (user_id) DO UPDATE
      SET vibe = EXCLUDED.vibe,
          stack_tags = EXCLUDED.stack_tags,
          topic = EXCLUDED.topic,
          status = 'matched',
          matched_room_id = v_room_id,
          expires_at = NOW() + INTERVAL '5 minutes';

    RETURN QUERY SELECT v_room_id, v_partner.user_id, v_score, 'matched'::TEXT;
    RETURN;
  END IF;

  -- No partner available yet -> enqueue self
  INSERT INTO public.match_queue (user_id, vibe, stack_tags, topic, status, matched_room_id, joined_at, expires_at)
  VALUES (v_me, p_vibe, p_stack_tags, p_topic, 'waiting', NULL, NOW(), NOW() + INTERVAL '5 minutes')
  ON CONFLICT (user_id) DO UPDATE
    SET vibe = EXCLUDED.vibe,
        stack_tags = EXCLUDED.stack_tags,
        topic = EXCLUDED.topic,
        status = 'waiting',
        matched_room_id = NULL,
        joined_at = NOW(),
        expires_at = NOW() + INTERVAL '5 minutes';

  RETURN QUERY SELECT NULL::UUID, NULL::UUID, 0, 'waiting'::TEXT;
END;
$$;
