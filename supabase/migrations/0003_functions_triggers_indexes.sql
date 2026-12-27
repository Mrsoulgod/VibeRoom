-- ============================================================================
-- VibeRoom Migration 0003: Indexes, Triggers, RPCs, and Audit Automation
-- ============================================================================

-- 1. Performance Indexes for 10k concurrent users & cursor pagination
CREATE INDEX IF NOT EXISTS idx_sessions_feed_trending
  ON public.sessions (activity_score DESC, created_at DESC, id DESC)
  WHERE deleted_at IS NULL AND visibility = 'public';

CREATE INDEX IF NOT EXISTS idx_sessions_status_created
  ON public.sessions (status, created_at DESC, id DESC)
  WHERE deleted_at IS NULL AND visibility = 'public';

CREATE INDEX IF NOT EXISTS idx_sessions_stack_gin
  ON public.sessions USING GIN (stack);

CREATE INDEX IF NOT EXISTS idx_sessions_help_wanted_gin
  ON public.sessions USING GIN (help_wanted_tags);

CREATE INDEX IF NOT EXISTS idx_profiles_stack_skills_gin
  ON public.profiles USING GIN (stack_skills);

CREATE INDEX IF NOT EXISTS idx_snapshots_session_created
  ON public.snapshots (session_id, created_at DESC, id DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_prompt_entries_session_created
  ON public.prompt_entries (session_id, created_at ASC, id ASC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_comments_session_created
  ON public.comments (session_id, created_at ASC, id ASC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_comments_snapshot
  ON public.comments (snapshot_id, created_at ASC)
  WHERE deleted_at IS NULL AND snapshot_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_suggestions_session_created
  ON public.suggestions (session_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_ratings_session
  ON public.ratings (session_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_help_requests_active
  ON public.help_requests (is_active, created_at DESC)
  WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_async_jobs_poll
  ON public.async_jobs (status, run_after ASC)
  WHERE status IN ('queued', 'failed');

CREATE INDEX IF NOT EXISTS idx_audit_logs_resource
  ON public.audit_logs (resource_type, resource_id, created_at DESC);

-- 2. Updated-at timestamp trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_sessions_updated_at ON public.sessions;
CREATE TRIGGER trg_sessions_updated_at
  BEFORE UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_comments_updated_at ON public.comments;
CREATE TRIGGER trg_comments_updated_at
  BEFORE UPDATE ON public.comments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_ratings_updated_at ON public.ratings;
CREATE TRIGGER trg_ratings_updated_at
  BEFORE UPDATE ON public.ratings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Auto-create profile + reputation on auth.users signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
BEGIN
  base_username := regexp_replace(
    lower(COALESCE(NEW.raw_user_meta_data->>'user_name', split_part(COALESCE(NEW.email, 'viber'), '@', 1))),
    '[^a-z0-9_-]', '', 'g'
  );
  IF char_length(base_username) < 2 THEN
    base_username := 'viber';
  END IF;
  final_username := left(base_username, 24) || '_' || substr(replace(NEW.id::text, '-', ''), 1, 6);

  INSERT INTO public.profiles (id, username, display_name, avatar_url)
  VALUES (
    NEW.id,
    final_username,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', final_username),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.reputation (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Rating history + reputation-weighted average recalculation
CREATE OR REPLACE FUNCTION public.sync_rating_and_history()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_weight NUMERIC(5,3);
BEGIN
  SELECT COALESCE(r.weight, 1.000) INTO user_weight
  FROM public.reputation r
  WHERE r.user_id = NEW.user_id;

  NEW.rater_weight := COALESCE(user_weight, 1.000);

  INSERT INTO public.rating_history (
    rating_id, session_id, user_id,
    idea_score, ux_score, feasibility_score, polish_score, note
  ) VALUES (
    NEW.id, NEW.session_id, NEW.user_id,
    NEW.idea_score, NEW.ux_score, NEW.feasibility_score, NEW.polish_score, NEW.note
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ratings_before_upsert ON public.ratings;
CREATE TRIGGER trg_ratings_before_upsert
  BEFORE INSERT OR UPDATE ON public.ratings
  FOR EACH ROW EXECUTE FUNCTION public.sync_rating_and_history();

CREATE OR REPLACE FUNCTION public.recompute_session_rating_agg()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_session_id UUID;
BEGIN
  v_session_id := COALESCE(NEW.session_id, OLD.session_id);

  UPDATE public.sessions s
  SET
    weighted_rating_avg = COALESCE((
      SELECT ROUND(
        SUM(((r.idea_score + r.ux_score + r.feasibility_score + r.polish_score) / 4.0) * r.rater_weight)
        / NULLIF(SUM(r.rater_weight), 0),
        2
      )
      FROM public.ratings r
      WHERE r.session_id = v_session_id
    ), 0.00),
    rating_count = (SELECT COUNT(*) FROM public.ratings r WHERE r.session_id = v_session_id)
  WHERE s.id = v_session_id;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_ratings_after_change ON public.ratings;
CREATE TRIGGER trg_ratings_after_change
  AFTER INSERT OR UPDATE OR DELETE ON public.ratings
  FOR EACH ROW EXECUTE FUNCTION public.recompute_session_rating_agg();

-- 5. Audit logging triggers for tokens, visibility changes, preview approval, soft deletes
CREATE OR REPLACE FUNCTION public.audit_api_token_events()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_logs (actor_id, action, resource_type, resource_id, metadata)
    VALUES (NEW.user_id, 'token.created', 'api_token', NEW.id, jsonb_build_object(
      'session_id', NEW.session_id,
      'scopes', NEW.scopes,
      'prefix', NEW.token_prefix
    ));
  ELSIF TG_OP = 'UPDATE' AND OLD.revoked_at IS NULL AND NEW.revoked_at IS NOT NULL THEN
    INSERT INTO public.audit_logs (actor_id, action, resource_type, resource_id, metadata)
    VALUES (NEW.user_id, 'token.revoked', 'api_token', NEW.id, jsonb_build_object(
      'session_id', NEW.session_id,
      'prefix', NEW.token_prefix
    ));
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_api_tokens ON public.api_tokens;
CREATE TRIGGER trg_audit_api_tokens
  AFTER INSERT OR UPDATE ON public.api_tokens
  FOR EACH ROW EXECUTE FUNCTION public.audit_api_token_events();

CREATE OR REPLACE FUNCTION public.audit_session_events()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.visibility IS DISTINCT FROM NEW.visibility THEN
    INSERT INTO public.audit_logs (actor_id, action, resource_type, resource_id, metadata)
    VALUES (auth.uid(), 'session.visibility_changed', 'session', NEW.id, jsonb_build_object(
      'from', OLD.visibility, 'to', NEW.visibility
    ));
  END IF;

  IF OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL THEN
    INSERT INTO public.audit_logs (actor_id, action, resource_type, resource_id, metadata)
    VALUES (auth.uid(), 'session.deleted', 'session', NEW.id, jsonb_build_object('slug', NEW.slug));
  END IF;

  IF OLD.preview_approved = FALSE AND NEW.preview_approved = TRUE THEN
    INSERT INTO public.audit_logs (actor_id, action, resource_type, resource_id, metadata)
    VALUES (auth.uid(), 'session.preview_approved', 'session', NEW.id, jsonb_build_object('preview_url', NEW.preview_url));
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_sessions ON public.sessions;
CREATE TRIGGER trg_audit_sessions
  AFTER UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.audit_session_events();

-- 6. Direct slug lookup RPC (supports public + unlisted without exposing unlisted in table scans)
CREATE OR REPLACE FUNCTION public.get_session_by_slug(p_slug TEXT)
RETURNS SETOF public.sessions
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.*
  FROM public.sessions s
  WHERE s.slug = p_slug
    AND s.deleted_at IS NULL
    AND (
      s.visibility IN ('public', 'unlisted')
      OR s.host_id = auth.uid()
      OR public.is_moderator()
    )
  LIMIT 1;
$$;

-- 7. Fork RPC: copies brief + redacted prompt history into a new session owned by caller
CREATE OR REPLACE FUNCTION public.fork_session(
  p_source_session_id UUID,
  p_new_title TEXT DEFAULT NULL,
  p_visibility session_visibility DEFAULT 'public'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_src public.sessions%ROWTYPE;
  v_new_id UUID := gen_random_uuid();
  v_new_slug TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required to fork a session';
  END IF;

  SELECT * INTO v_src
  FROM public.sessions
  WHERE id = p_source_session_id
    AND deleted_at IS NULL
    AND (visibility IN ('public', 'unlisted') OR host_id = auth.uid());

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Source session not found or inaccessible';
  END IF;

  v_new_slug := left(regexp_replace(lower(COALESCE(p_new_title, v_src.title)), '[^a-z0-9]+', '-', 'g'), 48)
    || '-fork-' || substr(replace(v_new_id::text, '-', ''), 1, 6);

  INSERT INTO public.sessions (
    id, slug, host_id, forked_from_id, title, idea_one_liner,
    stack, status, help_wanted_tags, visibility
  ) VALUES (
    v_new_id,
    trim(BOTH '-' FROM v_new_slug),
    auth.uid(),
    v_src.id,
    COALESCE(p_new_title, v_src.title || ' (Fork)'),
    v_src.idea_one_liner,
    v_src.stack,
    'idea',
    '{}',
    p_visibility
  );

  INSERT INTO public.prompt_entries (
    session_id, author_id, tool_name, redacted_prompt, outcome_note,
    redaction_count, redaction_findings, host_reviewed
  )
  SELECT
    v_new_id, auth.uid(), pe.tool_name, pe.redacted_prompt, pe.outcome_note,
    pe.redaction_count, pe.redaction_findings, TRUE
  FROM public.prompt_entries pe
  WHERE pe.session_id = v_src.id
    AND pe.deleted_at IS NULL
    AND pe.host_reviewed = TRUE
  ORDER BY pe.created_at ASC;

  RETURN v_new_id;
END;
$$;

-- 8. Match helpers for Stuck Mode by overlapping stack skills & reputation
CREATE OR REPLACE FUNCTION public.match_stuck_helpers(p_session_id UUID, p_limit INT DEFAULT 10)
RETURNS TABLE (
  user_id UUID,
  username TEXT,
  display_name TEXT,
  avatar_url TEXT,
  matched_tags TEXT[],
  reputation_weight NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH target AS (
    SELECT host_id, stack || help_wanted_tags AS tags
    FROM public.sessions
    WHERE id = p_session_id AND deleted_at IS NULL
  )
  SELECT
    p.id AS user_id,
    p.username,
    p.display_name,
    p.avatar_url,
    ARRAY(SELECT unnest(p.stack_skills) INTERSECT SELECT unnest(t.tags)) AS matched_tags,
    COALESCE(r.weight, 1.000) AS reputation_weight
  FROM public.profiles p
  CROSS JOIN target t
  LEFT JOIN public.reputation r ON r.user_id = p.id
  WHERE p.id <> t.host_id
    AND p.stack_skills && t.tags
  ORDER BY cardinality(ARRAY(SELECT unnest(p.stack_skills) INTERSECT SELECT unnest(t.tags))) DESC,
           COALESCE(r.weight, 1.000) DESC
  LIMIT GREATEST(1, LEAST(p_limit, 25));
$$;

-- 9. Atomic Token Bucket Rate Limiter (Postgres fallback when Redis/DO unavailable)
CREATE OR REPLACE FUNCTION public.consume_rate_limit(
  p_bucket_key TEXT,
  p_capacity NUMERIC,
  p_refill_per_sec NUMERIC
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tokens NUMERIC;
  v_last TIMESTAMPTZ;
  v_now TIMESTAMPTZ := NOW();
  v_elapsed NUMERIC;
BEGIN
  INSERT INTO public.rate_limit_buckets (bucket_key, tokens, last_refill)
  VALUES (p_bucket_key, p_capacity, v_now)
  ON CONFLICT (bucket_key) DO NOTHING;

  SELECT tokens, last_refill INTO v_tokens, v_last
  FROM public.rate_limit_buckets
  WHERE bucket_key = p_bucket_key
  FOR UPDATE;

  v_elapsed := EXTRACT(EPOCH FROM (v_now - v_last));
  v_tokens := LEAST(p_capacity, v_tokens + (v_elapsed * p_refill_per_sec));

  IF v_tokens < 1 THEN
    UPDATE public.rate_limit_buckets
    SET tokens = v_tokens, last_refill = v_now
    WHERE bucket_key = p_bucket_key;
    RETURN FALSE;
  END IF;

  UPDATE public.rate_limit_buckets
  SET tokens = v_tokens - 1, last_refill = v_now
  WHERE bucket_key = p_bucket_key;
  RETURN TRUE;
END;
$$;
