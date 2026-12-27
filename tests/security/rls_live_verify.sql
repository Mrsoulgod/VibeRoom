-- ============================================================================
-- Live Postgres / Supabase RLS Verification Script
-- Run with: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f tests/security/rls_live_verify.sql
-- ============================================================================

BEGIN;

-- Create two test auth users
INSERT INTO auth.users (id, email) VALUES
  ('10000000-0000-4000-8000-000000000001', 'host@test.local'),
  ('10000000-0000-4000-8000-000000000002', 'viewer@test.local')
ON CONFLICT (id) DO NOTHING;

-- Host creates public, unlisted, and private sessions
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);

INSERT INTO public.sessions (id, slug, host_id, title, idea_one_liner, visibility)
VALUES
  ('20000000-0000-4000-8000-000000000001', 'pub-room', '10000000-0000-4000-8000-000000000001', 'Public Room', 'Public idea test', 'public'),
  ('20000000-0000-4000-8000-000000000002', 'unlisted-room', '10000000-0000-4000-8000-000000000001', 'Unlisted Room', 'Unlisted idea test', 'unlisted'),
  ('20000000-0000-4000-8000-000000000003', 'private-room', '10000000-0000-4000-8000-000000000001', 'Private Room', 'Private idea test', 'private');

-- Switch to viewer: must ONLY see public via direct table SELECT, never unlisted or private
SELECT set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);

DO $$
DECLARE v_count INT;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.sessions WHERE slug IN ('unlisted-room', 'private-room');
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'RLS FAILURE: viewer enumerated unlisted/private sessions (%)', v_count;
  END IF;

  SELECT COUNT(*) INTO v_count FROM public.get_session_by_slug('unlisted-room');
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'RPC FAILURE: viewer could not resolve unlisted-room by exact slug';
  END IF;

  SELECT COUNT(*) INTO v_count FROM public.get_session_by_slug('private-room');
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'RLS FAILURE: viewer accessed private-room via slug RPC';
  END IF;
END $$;

ROLLBACK;
