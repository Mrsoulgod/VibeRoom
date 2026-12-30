import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const schemaSql =
  fs.readFileSync(path.resolve('supabase/migrations/0001_initial_schema.sql'), 'utf8') +
  '\n' +
  fs.readFileSync(path.resolve('supabase/migrations/0005_matchmaking_and_community.sql'), 'utf8') +
  '\n' +
  fs.readFileSync(path.resolve('supabase/migrations/0006_profiles_onboarding_and_proposals.sql'), 'utf8') +
  '\n' +
  fs.readFileSync(path.resolve('supabase/migrations/0008_follows_builds_and_realtime.sql'), 'utf8') +
  '\n' +
  fs.readFileSync(
    path.resolve('supabase/migrations/0009_vibe_hour_arcade_squads_friends_hackathon.sql'),
    'utf8'
  ) +
  '\n' +
  fs.readFileSync(path.resolve('supabase/migrations/0011_sharded_vibe_bar_1m_scale.sql'), 'utf8') +
  '\n' +
  fs.readFileSync(path.resolve('supabase/migrations/0014_viberoom_idea_nominations.sql'), 'utf8');

const rlsSql =
  fs.readFileSync(path.resolve('supabase/migrations/0002_rls_and_security.sql'), 'utf8') +
  '\n' +
  fs.readFileSync(path.resolve('supabase/migrations/0005_matchmaking_and_community.sql'), 'utf8') +
  '\n' +
  fs.readFileSync(path.resolve('supabase/migrations/0006_profiles_onboarding_and_proposals.sql'), 'utf8') +
  '\n' +
  fs.readFileSync(path.resolve('supabase/migrations/0008_follows_builds_and_realtime.sql'), 'utf8') +
  '\n' +
  fs.readFileSync(
    path.resolve('supabase/migrations/0009_vibe_hour_arcade_squads_friends_hackathon.sql'),
    'utf8'
  ) +
  '\n' +
  fs.readFileSync(path.resolve('supabase/migrations/0011_sharded_vibe_bar_1m_scale.sql'), 'utf8') +
  '\n' +
  fs.readFileSync(path.resolve('supabase/migrations/0014_viberoom_idea_nominations.sql'), 'utf8');

describe('Database RLS Policy Completeness', () => {
  it('enables ROW LEVEL SECURITY on every created table', () => {
    const tableMatches = Array.from(
      schemaSql.matchAll(/CREATE TABLE IF NOT EXISTS public\.([a-z_]+)/g),
      (m) => m[1]!
    );
    expect(tableMatches.length).toBeGreaterThanOrEqual(46);

    for (const tbl of tableMatches) {
      expect(rlsSql).toContain(`ALTER TABLE public.${tbl} ENABLE ROW LEVEL SECURITY;`);
    }
  });

  it('keeps unlisted and private sessions out of direct sessions SELECT policy', () => {
    expect(rlsSql).toMatch(/CREATE POLICY sessions_select_public_or_host[\s\S]*?visibility = 'public'/);
    expect(rlsSql).not.toMatch(/CREATE POLICY sessions_select_public_or_host[\s\S]*?'unlisted'/);
  });

  it('prevents hosts from rating their own sessions and locks down private tables', () => {
    expect(rlsSql).toContain('NOT public.is_session_host(session_id)');
    expect(rlsSql).toContain('FORCE ROW LEVEL SECURITY');
    expect(rlsSql).not.toMatch(/CREATE POLICY.*ON public\.async_jobs/);
    expect(rlsSql).not.toMatch(/CREATE POLICY.*ON public\.rate_limit_buckets/);
  });

  it('restricts 1-on-1 match rooms, DMs to accepted friends, and blocks unsafe messages', () => {
    expect(rlsSql).toContain('player_a = auth.uid() OR player_b = auth.uid()');
    expect(rlsSql).toContain("f.status = 'accepted'");
    expect(rlsSql).toContain('public.user_blocks');
  });
});
