-- Migration 0009: Whitepaper Features
-- Adds Weekly Vibe Hour, Accepted-Friends-Only Messaging, Blocks & Reports,
-- VibeRoom Arcade (10 sandboxed games, Daily Drop, non-cashout Coins/Streaks, Remix attribution),
-- Squads of 5, Weekly Hackathon, Partner Seeking fields, and Companion Pocket Ideas.

-- 1. Profile extensions: Adult launch check, Coins/Streaks, Partner Seeking status
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_adult_confirmed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS vibe_coins integer NOT NULL DEFAULT 50 CHECK (vibe_coins >= 0),
  ADD COLUMN IF NOT EXISTS streak_days integer NOT NULL DEFAULT 1 CHECK (streak_days >= 0),
  ADD COLUMN IF NOT EXISTS looking_for_partner boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS partner_skills_needed text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS partner_time_commitment text NOT NULL DEFAULT '';

-- 2. Community post extensions: Built with, Roast my app, Stuck tool SOS, YouTube embed, 30s Try URL
ALTER TABLE public.community_posts
  ADD COLUMN IF NOT EXISTS built_with text NOT NULL DEFAULT 'Claude Code',
  ADD COLUMN IF NOT EXISTS roast_requested boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS stuck_tool text,
  ADD COLUMN IF NOT EXISTS youtube_url text,
  ADD COLUMN IF NOT EXISTS try_app_url text;

-- 3. Weekly Vibe Hour windows & Check-ins (5 + 20 + 20 + 15 min)
CREATE TABLE IF NOT EXISTS public.vibe_hours (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  host_username text NOT NULL,
  stage text NOT NULL DEFAULT 'checkin' CHECK (stage IN ('upcoming', 'checkin', 'pair_1', 'rotate', 'wrapup', 'ended')),
  max_capacity integer NOT NULL DEFAULT 30,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.vibe_hour_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vibe_hour_id uuid NOT NULL REFERENCES public.vibe_hours(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_type text NOT NULL,
  building_summary text NOT NULL,
  help_needed text NOT NULL,
  paired_with_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (vibe_hour_id, user_id)
);

-- 4. Friendships & Accepted-Friends-Only Direct Messages + Blocks/Reports
CREATE TABLE IF NOT EXISTS public.friendships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  addressee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (requester_id <> addressee_id),
  UNIQUE (requester_id, addressee_id)
);

CREATE TABLE IF NOT EXISTS public.user_blocks (
  blocker_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE TABLE IF NOT EXISTS public.direct_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (sender_id <> recipient_id)
);

CREATE TABLE IF NOT EXISTS public.abuse_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_kind text NOT NULL CHECK (target_kind IN ('user', 'post', 'live_room', 'dm', 'game')),
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. VibeRoom Arcade (Sandboxed domain games, zero-cashout Coins/Streaks, Remix lineage)
CREATE TABLE IF NOT EXISTS public.arcade_games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  maker_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  built_with text NOT NULL,
  sandbox_origin text NOT NULL,
  remixed_from_game_id uuid REFERENCES public.arcade_games(id) ON DELETE SET NULL,
  maker_permission_granted boolean NOT NULL DEFAULT true,
  is_daily_drop boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.arcade_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES public.arcade_games(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score integer NOT NULL CHECK (score >= 0),
  is_daily_drop boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Squads of 5 (shared streak, chat, weekly goal)
CREATE TABLE IF NOT EXISTS public.squads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  weekly_goal text NOT NULL,
  streak_days integer NOT NULL DEFAULT 1,
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.squad_members (
  squad_id uuid NOT NULL REFERENCES public.squads(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (squad_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.squad_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  squad_id uuid NOT NULL REFERENCES public.squads(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Weekly Hackathon (free to enter, builders retain 100% ownership)
CREATE TABLE IF NOT EXISTS public.hackathon_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_label text NOT NULL,
  theme text NOT NULL,
  builder_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  summary text NOT NULL,
  built_with text NOT NULL,
  demo_url text,
  usefulness_score numeric(3,2) NOT NULL DEFAULT 0,
  execution_score numeric(3,2) NOT NULL DEFAULT 0,
  originality_score numeric(3,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Companion Pocket Mode Ideas
CREATE TABLE IF NOT EXISTS public.companion_ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  note text NOT NULL,
  built_with_hint text NOT NULL DEFAULT 'Claude Code',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable & Force Row Level Security on every new table
ALTER TABLE public.vibe_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vibe_hours FORCE ROW LEVEL SECURITY;

ALTER TABLE public.vibe_hour_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vibe_hour_checkins FORCE ROW LEVEL SECURITY;

ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships FORCE ROW LEVEL SECURITY;

ALTER TABLE public.user_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_blocks FORCE ROW LEVEL SECURITY;

ALTER TABLE public.direct_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.direct_messages FORCE ROW LEVEL SECURITY;

ALTER TABLE public.abuse_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.abuse_reports FORCE ROW LEVEL SECURITY;

ALTER TABLE public.arcade_games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arcade_games FORCE ROW LEVEL SECURITY;

ALTER TABLE public.arcade_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arcade_scores FORCE ROW LEVEL SECURITY;

ALTER TABLE public.squads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.squads FORCE ROW LEVEL SECURITY;

ALTER TABLE public.squad_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.squad_members FORCE ROW LEVEL SECURITY;

ALTER TABLE public.squad_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.squad_messages FORCE ROW LEVEL SECURITY;

ALTER TABLE public.hackathon_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hackathon_entries FORCE ROW LEVEL SECURITY;

ALTER TABLE public.companion_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companion_ideas FORCE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY vibe_hours_select_all ON public.vibe_hours FOR SELECT USING (true);
CREATE POLICY vibe_hour_checkins_select_all ON public.vibe_hour_checkins FOR SELECT USING (true);
CREATE POLICY vibe_hour_checkins_insert_own ON public.vibe_hour_checkins
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY friendships_select_participants ON public.friendships
  FOR SELECT USING (auth.uid() = requester_id OR auth.uid() = addressee_id);
CREATE POLICY friendships_insert_requester ON public.friendships
  FOR INSERT WITH CHECK (auth.uid() = requester_id);
CREATE POLICY friendships_update_participant ON public.friendships
  FOR UPDATE USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

CREATE POLICY user_blocks_manage_own ON public.user_blocks
  FOR ALL USING (auth.uid() = blocker_id) WITH CHECK (auth.uid() = blocker_id);

-- Accepted friends only messaging, excluding blocked relationships
CREATE POLICY direct_messages_select_friends ON public.direct_messages
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = recipient_id);
CREATE POLICY direct_messages_insert_accepted_friends ON public.direct_messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.friendships f
      WHERE f.status = 'accepted'
        AND ((f.requester_id = sender_id AND f.addressee_id = recipient_id)
          OR (f.requester_id = recipient_id AND f.addressee_id = sender_id))
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.user_blocks b
      WHERE (b.blocker_id = recipient_id AND b.blocked_id = sender_id)
         OR (b.blocker_id = sender_id AND b.blocked_id = recipient_id)
    )
  );

CREATE POLICY abuse_reports_insert_own ON public.abuse_reports
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY arcade_games_select_all ON public.arcade_games FOR SELECT USING (true);
CREATE POLICY arcade_games_insert_own ON public.arcade_games
  FOR INSERT WITH CHECK (auth.uid() = maker_id);

CREATE POLICY arcade_scores_select_all ON public.arcade_scores FOR SELECT USING (true);
CREATE POLICY arcade_scores_insert_own ON public.arcade_scores
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY squads_select_all ON public.squads FOR SELECT USING (true);
CREATE POLICY squads_insert_own ON public.squads FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY squad_members_select_all ON public.squad_members FOR SELECT USING (true);
CREATE POLICY squad_members_insert_own ON public.squad_members
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY squad_messages_select_members ON public.squad_messages
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.squad_members m WHERE m.squad_id = squad_messages.squad_id AND m.user_id = auth.uid())
  );
CREATE POLICY squad_messages_insert_members ON public.squad_messages
  FOR INSERT WITH CHECK (
    auth.uid() = author_id
    AND EXISTS (SELECT 1 FROM public.squad_members m WHERE m.squad_id = squad_messages.squad_id AND m.user_id = auth.uid())
  );

CREATE POLICY hackathon_entries_select_all ON public.hackathon_entries FOR SELECT USING (true);
CREATE POLICY hackathon_entries_insert_own ON public.hackathon_entries
  FOR INSERT WITH CHECK (auth.uid() = builder_id);

CREATE POLICY companion_ideas_own ON public.companion_ideas
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
