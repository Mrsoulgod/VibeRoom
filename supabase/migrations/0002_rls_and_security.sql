-- ============================================================================
-- VibeRoom Migration 0002: Row Level Security (Deny by Default on Every Table)
-- ============================================================================

-- Enable RLS on ALL 16 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reputation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rating_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whiteboard_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_recaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.abuse_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.async_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limit_buckets ENABLE ROW LEVEL SECURITY;

-- Force RLS even for table owners (except superuser / service_role bypass)
ALTER TABLE public.sessions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.api_tokens FORCE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs FORCE ROW LEVEL SECURITY;

-- Helper functions for RLS evaluation
CREATE OR REPLACE FUNCTION public.is_moderator()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_moderator FROM public.profiles WHERE id = auth.uid()),
    FALSE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_session_host(p_session_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.sessions s
    WHERE s.id = p_session_id
      AND s.host_id = auth.uid()
      AND s.deleted_at IS NULL
  );
$$;

CREATE OR REPLACE FUNCTION public.can_view_session(p_session_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.sessions s
    WHERE s.id = p_session_id
      AND s.deleted_at IS NULL
      AND (
        s.visibility IN ('public', 'unlisted')
        OR s.host_id = auth.uid()
        OR public.is_moderator()
      )
  );
$$;

CREATE OR REPLACE FUNCTION public.can_interact_session(p_session_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL AND public.can_view_session(p_session_id);
$$;

-- ----------------------------------------------------------------------------
-- 1. profiles
-- ----------------------------------------------------------------------------
CREATE POLICY profiles_select_public ON public.profiles
  FOR SELECT USING (TRUE);

CREATE POLICY profiles_insert_self ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id AND is_moderator = FALSE);

CREATE POLICY profiles_update_self ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND is_moderator = (SELECT p.is_moderator FROM public.profiles p WHERE p.id = auth.uid())
  );

-- ----------------------------------------------------------------------------
-- 2. reputation (read-only to everyone; mutated only via triggers/service role)
-- ----------------------------------------------------------------------------
CREATE POLICY reputation_select_public ON public.reputation
  FOR SELECT USING (TRUE);

-- ----------------------------------------------------------------------------
-- 3. sessions
-- Discovery feed only sees 'public'; host/moderators see all own non-deleted.
-- Unlisted sessions are fetched by exact slug via get_session_by_slug() RPC
-- so they cannot be enumerated via table scans!
-- ----------------------------------------------------------------------------
CREATE POLICY sessions_select_public_or_host ON public.sessions
  FOR SELECT USING (
    deleted_at IS NULL AND (
      visibility = 'public'
      OR host_id = auth.uid()
      OR public.is_moderator()
    )
  );

CREATE POLICY sessions_insert_host ON public.sessions
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL
    AND host_id = auth.uid()
    AND preview_approved = FALSE
  );

CREATE POLICY sessions_update_host ON public.sessions
  FOR UPDATE USING (
    host_id = auth.uid() AND deleted_at IS NULL
  )
  WITH CHECK (
    host_id = auth.uid()
  );

-- Soft-delete preferred; hard delete disallowed from client
CREATE POLICY sessions_delete_none ON public.sessions
  FOR DELETE USING (FALSE);

-- ----------------------------------------------------------------------------
-- 4. api_tokens (strictly private to token owner; never public)
-- ----------------------------------------------------------------------------
CREATE POLICY api_tokens_select_owner ON public.api_tokens
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY api_tokens_insert_owner ON public.api_tokens
  FOR INSERT WITH CHECK (
    user_id = auth.uid()
    AND public.is_session_host(session_id)
  );

CREATE POLICY api_tokens_update_owner ON public.api_tokens
  FOR UPDATE USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY api_tokens_delete_owner ON public.api_tokens
  FOR DELETE USING (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 5. snapshots
-- ----------------------------------------------------------------------------
CREATE POLICY snapshots_select_viewable ON public.snapshots
  FOR SELECT USING (
    deleted_at IS NULL AND public.can_view_session(session_id)
  );

CREATE POLICY snapshots_insert_host ON public.snapshots
  FOR INSERT WITH CHECK (
    author_id = auth.uid() AND public.is_session_host(session_id)
  );

CREATE POLICY snapshots_update_host ON public.snapshots
  FOR UPDATE USING (
    public.is_session_host(session_id) OR public.is_moderator()
  )
  WITH CHECK (
    public.is_session_host(session_id) OR public.is_moderator()
  );

-- ----------------------------------------------------------------------------
-- 6. prompt_entries
-- ----------------------------------------------------------------------------
CREATE POLICY prompt_entries_select_viewable ON public.prompt_entries
  FOR SELECT USING (
    deleted_at IS NULL
    AND host_reviewed = TRUE
    AND public.can_view_session(session_id)
  );

CREATE POLICY prompt_entries_insert_host ON public.prompt_entries
  FOR INSERT WITH CHECK (
    author_id = auth.uid() AND public.is_session_host(session_id)
  );

CREATE POLICY prompt_entries_update_host ON public.prompt_entries
  FOR UPDATE USING (
    public.is_session_host(session_id) OR public.is_moderator()
  )
  WITH CHECK (
    public.is_session_host(session_id) OR public.is_moderator()
  );

-- ----------------------------------------------------------------------------
-- 7. comments (anchored, threaded)
-- ----------------------------------------------------------------------------
CREATE POLICY comments_select_viewable ON public.comments
  FOR SELECT USING (
    deleted_at IS NULL AND public.can_view_session(session_id)
  );

CREATE POLICY comments_insert_authed ON public.comments
  FOR INSERT WITH CHECK (
    author_id = auth.uid() AND public.can_interact_session(session_id)
  );

CREATE POLICY comments_update_author_or_host ON public.comments
  FOR UPDATE USING (
    deleted_at IS NULL AND (
      author_id = auth.uid()
      OR public.is_session_host(session_id)
      OR public.is_moderator()
    )
  );

-- ----------------------------------------------------------------------------
-- 8. suggestions ("try this prompt")
-- ----------------------------------------------------------------------------
CREATE POLICY suggestions_select_viewable ON public.suggestions
  FOR SELECT USING (
    deleted_at IS NULL AND public.can_view_session(session_id)
  );

CREATE POLICY suggestions_insert_authed ON public.suggestions
  FOR INSERT WITH CHECK (
    author_id = auth.uid()
    AND public.can_interact_session(session_id)
    AND status = 'pending'
  );

-- Only session host can accept/reject suggestions
CREATE POLICY suggestions_update_host_review ON public.suggestions
  FOR UPDATE USING (
    deleted_at IS NULL AND (
      public.is_session_host(session_id) OR public.is_moderator()
    )
  )
  WITH CHECK (
    public.is_session_host(session_id) OR public.is_moderator()
  );

-- ----------------------------------------------------------------------------
-- 9. ratings & rating_history
-- ----------------------------------------------------------------------------
CREATE POLICY ratings_select_viewable ON public.ratings
  FOR SELECT USING (public.can_view_session(session_id));

CREATE POLICY ratings_insert_authed ON public.ratings
  FOR INSERT WITH CHECK (
    user_id = auth.uid()
    AND public.can_interact_session(session_id)
    AND NOT public.is_session_host(session_id) -- hosts cannot rate their own session
  );

CREATE POLICY ratings_update_self ON public.ratings
  FOR UPDATE USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY rating_history_select_viewable ON public.rating_history
  FOR SELECT USING (public.can_view_session(session_id));

-- ----------------------------------------------------------------------------
-- 10. whiteboard_docs
-- ----------------------------------------------------------------------------
CREATE POLICY whiteboard_docs_select_viewable ON public.whiteboard_docs
  FOR SELECT USING (public.can_view_session(session_id));

CREATE POLICY whiteboard_docs_upsert_authed ON public.whiteboard_docs
  FOR INSERT WITH CHECK (public.can_interact_session(session_id));

CREATE POLICY whiteboard_docs_update_authed ON public.whiteboard_docs
  FOR UPDATE USING (public.can_interact_session(session_id))
  WITH CHECK (public.can_interact_session(session_id));

-- ----------------------------------------------------------------------------
-- 11. help_requests (Stuck mode)
-- ----------------------------------------------------------------------------
CREATE POLICY help_requests_select_viewable ON public.help_requests
  FOR SELECT USING (public.can_view_session(session_id));

CREATE POLICY help_requests_insert_host ON public.help_requests
  FOR INSERT WITH CHECK (
    host_id = auth.uid() AND public.is_session_host(session_id)
  );

CREATE POLICY help_requests_update_host ON public.help_requests
  FOR UPDATE USING (host_id = auth.uid() AND public.is_session_host(session_id));

-- ----------------------------------------------------------------------------
-- 12. session_recaps (read-only to viewers; written by async queue service role)
-- ----------------------------------------------------------------------------
CREATE POLICY session_recaps_select_viewable ON public.session_recaps
  FOR SELECT USING (public.can_view_session(session_id));

-- ----------------------------------------------------------------------------
-- 13. abuse_reports (reporter sees own; moderators see all)
-- ----------------------------------------------------------------------------
CREATE POLICY abuse_reports_select_own_or_mod ON public.abuse_reports
  FOR SELECT USING (reporter_id = auth.uid() OR public.is_moderator());

CREATE POLICY abuse_reports_insert_authed ON public.abuse_reports
  FOR INSERT WITH CHECK (
    auth.uid() IS NOT NULL
    AND reporter_id = auth.uid()
    AND status = 'open'
  );

CREATE POLICY abuse_reports_update_mod ON public.abuse_reports
  FOR UPDATE USING (public.is_moderator())
  WITH CHECK (public.is_moderator());

-- ----------------------------------------------------------------------------
-- 14. audit_logs (host sees own resource logs; moderators see all; append-only via triggers/service role)
-- ----------------------------------------------------------------------------
CREATE POLICY audit_logs_select_actor_or_mod ON public.audit_logs
  FOR SELECT USING (actor_id = auth.uid() OR public.is_moderator());

-- ----------------------------------------------------------------------------
-- 15 & 16. async_jobs & rate_limit_buckets: NO public/client policies (deny all by default; service_role only)
-- ----------------------------------------------------------------------------
