-- 0011_sharded_vibe_bar_1m_scale.sql
-- Sharded O(1) Vibe Bar matchmaking queue + room-scoped message persistence
-- Designed for 1M concurrent builders using topic-sharded FIFO queues + SKIP LOCKED.

CREATE TABLE IF NOT EXISTS public.vibe_bar_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL,
  display_name text NOT NULL,
  topic text NOT NULL DEFAULT 'demo' CHECK (topic IN ('demo', 'stuck', 'roast', 'cofounder')),
  shard_id smallint NOT NULL CHECK (shard_id >= 0 AND shard_id < 64),
  building_summary text NOT NULL DEFAULT '',
  stack_tags text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'matched', 'left')),
  matched_room_id text,
  matched_with_username text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, status) DEFERRABLE INITIALLY DEFERRED
);

CREATE INDEX IF NOT EXISTS idx_vibe_bar_queue_shard_fifo
  ON public.vibe_bar_queue (topic, shard_id, status, created_at ASC)
  WHERE status = 'waiting';

CREATE TABLE IF NOT EXISTS public.room_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id text NOT NULL,
  sender_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_handle text NOT NULL,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  kind text NOT NULL DEFAULT 'chat' CHECK (kind IN ('chat', 'cheer', 'icebreaker', 'prompt', 'system')),
  created_at bigint NOT NULL DEFAULT ((extract(epoch FROM now()) * 1000)::bigint)
);

CREATE INDEX IF NOT EXISTS idx_room_messages_room_time
  ON public.room_messages (room_id, created_at ASC);

ALTER TABLE public.vibe_bar_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vibe_bar_queue FORCE ROW LEVEL SECURITY;

ALTER TABLE public.room_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_messages FORCE ROW LEVEL SECURITY;

-- Queue rows are private to their owner; cross-user matching runs exclusively via SECURITY DEFINER RPC.
CREATE POLICY vibe_bar_queue_select_own ON public.vibe_bar_queue
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY vibe_bar_queue_insert_own ON public.vibe_bar_queue
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY vibe_bar_queue_update_own ON public.vibe_bar_queue
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY vibe_bar_queue_delete_own ON public.vibe_bar_queue
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Room messages are readable and writable only by participants who hold a matched queue row or authentic sender ownership.
CREATE POLICY room_messages_select_participant ON public.room_messages
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.vibe_bar_queue q
      WHERE q.matched_room_id = room_messages.room_id
        AND q.user_id = auth.uid()
    )
    OR sender_id = auth.uid()
  );

CREATE POLICY room_messages_insert_authenticated ON public.room_messages
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = sender_id);

-- Lock-free O(1) FIFO pairing per (topic, shard_id) using FOR UPDATE SKIP LOCKED.
CREATE OR REPLACE FUNCTION public.claim_vibe_bar_pair(
  p_user_id uuid,
  p_username text,
  p_display_name text,
  p_topic text,
  p_shard_id smallint,
  p_building_summary text DEFAULT '',
  p_stack_tags text[] DEFAULT '{}'
)
RETURNS TABLE (
  matched boolean,
  room_id text,
  partner_username text,
  partner_display_name text,
  shard_id smallint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_partner public.vibe_bar_queue%ROWTYPE;
  v_room_id text;
BEGIN
  IF auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Unauthorized queue claim';
  END IF;

  DELETE FROM public.vibe_bar_queue
  WHERE user_id = p_user_id AND status = 'waiting';

  SELECT *
  INTO v_partner
  FROM public.vibe_bar_queue q
  WHERE q.topic = p_topic
    AND q.shard_id = p_shard_id
    AND q.status = 'waiting'
    AND q.user_id <> p_user_id
  ORDER BY q.created_at ASC
  FOR UPDATE SKIP LOCKED
  LIMIT 1;

  IF FOUND THEN
    v_room_id := 'bar-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);

    UPDATE public.vibe_bar_queue
    SET status = 'matched',
        matched_room_id = v_room_id,
        matched_with_username = p_username,
        updated_at = now()
    WHERE id = v_partner.id;

    INSERT INTO public.vibe_bar_queue (
      user_id, username, display_name, topic, shard_id, building_summary, stack_tags,
      status, matched_room_id, matched_with_username
    )
    VALUES (
      p_user_id, p_username, p_display_name, p_topic, p_shard_id, p_building_summary, p_stack_tags,
      'matched', v_room_id, v_partner.username
    );

    RETURN QUERY SELECT true, v_room_id, v_partner.username, v_partner.display_name, p_shard_id;
    RETURN;
  END IF;

  INSERT INTO public.vibe_bar_queue (
    user_id, username, display_name, topic, shard_id, building_summary, stack_tags, status
  )
  VALUES (
    p_user_id, p_username, p_display_name, p_topic, p_shard_id, p_building_summary, p_stack_tags, 'waiting'
  );

  RETURN QUERY SELECT false, NULL::text, NULL::text, NULL::text, p_shard_id;
END;
$$;
