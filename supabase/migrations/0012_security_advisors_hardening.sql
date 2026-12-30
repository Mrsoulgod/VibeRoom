-- 0012_security_advisors_hardening.sql
-- Tightens search_path and revokes unnecessary anon/authenticated EXECUTE grants on SECURITY DEFINER triggers & server RPCs.

ALTER FUNCTION public.set_updated_at() SET search_path = public;

-- Trigger & server-only functions should not be directly callable over Data API by anon/authenticated
REVOKE ALL ON FUNCTION public.audit_api_token_events() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.audit_session_events() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.recompute_session_rating_agg() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.sync_rating_and_history() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.consume_rate_limit(text, numeric, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, numeric, numeric) TO service_role;

-- Authenticated-only RPCs should never be callable by anon
REVOKE ALL ON FUNCTION public.claim_vibe_bar_pair(uuid, text, text, text, smallint, text, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_vibe_bar_pair(uuid, text, text, text, smallint, text, text[]) TO authenticated;

REVOKE ALL ON FUNCTION public.fork_session(uuid, text, public.session_visibility) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fork_session(uuid, text, public.session_visibility) TO authenticated;

REVOKE ALL ON FUNCTION public.join_and_match_player(public.match_vibe, text[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_and_match_player(public.match_vibe, text[], text) TO authenticated;

REVOKE ALL ON FUNCTION public.match_stuck_helpers(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.match_stuck_helpers(uuid, integer) TO authenticated;
