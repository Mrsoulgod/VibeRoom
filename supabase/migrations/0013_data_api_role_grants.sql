-- 0013_data_api_role_grants.sql
-- Explicit PostgREST Data API role privileges (RLS remains enforced on every table).
-- Keeps server-only tables (async_jobs, rate_limit_buckets) completely unexposed to anon/authenticated.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- Public & viewer-readable tables (protected by row-level policies)
GRANT SELECT ON TABLE
  public.profiles,
  public.reputation,
  public.sessions,
  public.snapshots,
  public.prompt_entries,
  public.comments,
  public.suggestions,
  public.ratings,
  public.rating_history,
  public.whiteboard_docs,
  public.help_requests,
  public.session_recaps,
  public.community_posts,
  public.community_post_comments,
  public.community_post_votes,
  public.community_post_proposals,
  public.user_follows,
  public.user_builds,
  public.builder_stories,
  public.prompt_library,
  public.vibe_hours,
  public.vibe_hour_checkins,
  public.arcade_games,
  public.arcade_scores,
  public.squads,
  public.squad_members,
  public.hackathon_entries
TO anon, authenticated;

-- Authenticated reads on private/member-scoped tables (enforced by owner/participant RLS)
GRANT SELECT ON TABLE
  public.api_tokens,
  public.abuse_reports,
  public.audit_logs,
  public.match_queue,
  public.match_rooms,
  public.match_messages,
  public.craft_completions,
  public.friendships,
  public.user_blocks,
  public.direct_messages,
  public.squad_messages,
  public.companion_ideas,
  public.vibe_bar_queue,
  public.room_messages
TO authenticated;

-- Authenticated writes (enforced by INSERT/UPDATE/DELETE RLS WITH CHECK / USING)
GRANT INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.sessions,
  public.api_tokens,
  public.snapshots,
  public.prompt_entries,
  public.comments,
  public.suggestions,
  public.ratings,
  public.whiteboard_docs,
  public.help_requests,
  public.abuse_reports,
  public.match_queue,
  public.match_rooms,
  public.match_messages,
  public.community_posts,
  public.community_post_comments,
  public.community_post_votes,
  public.community_post_proposals,
  public.craft_completions,
  public.user_follows,
  public.user_builds,
  public.builder_stories,
  public.prompt_library,
  public.vibe_hour_checkins,
  public.friendships,
  public.user_blocks,
  public.direct_messages,
  public.arcade_games,
  public.arcade_scores,
  public.squads,
  public.squad_members,
  public.squad_messages,
  public.hackathon_entries,
  public.companion_ideas,
  public.vibe_bar_queue,
  public.room_messages
TO authenticated;
