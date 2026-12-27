-- ============================================================================
-- VibeRoom Migration 0001: Core Entities, Tables, and Constraints
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Custom enums
DO $$ BEGIN
  CREATE TYPE session_status AS ENUM ('idea', 'building', 'stuck', 'polishing');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE session_visibility AS ENUM ('public', 'unlisted', 'private');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE snapshot_kind AS ENUM ('image', 'dom');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE comment_anchor_type AS ENUM ('snapshot_region', 'prompt_entry');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE suggestion_status AS ENUM ('pending', 'accepted', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE moderation_status AS ENUM ('open', 'reviewing', 'resolved', 'dismissed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE async_job_status AS ENUM ('queued', 'processing', 'completed', 'failed', 'dead_letter');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. Users / Profiles (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE CHECK (char_length(username) BETWEEN 2 AND 32 AND username ~ '^[a-zA-Z0-9_-]+$'),
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 64),
  avatar_url TEXT,
  bio TEXT DEFAULT '' CHECK (char_length(bio) <= 500),
  stack_skills TEXT[] NOT NULL DEFAULT '{}',
  is_moderator BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Reputation (separate table so users cannot self-edit reputation!)
CREATE TABLE IF NOT EXISTS public.reputation (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  score NUMERIC(8,2) NOT NULL DEFAULT 10.00 CHECK (score >= 1.00),
  helpful_suggestions INT NOT NULL DEFAULT 0 CHECK (helpful_suggestions >= 0),
  sessions_hosted INT NOT NULL DEFAULT 0 CHECK (sessions_hosted >= 0),
  ratings_given INT NOT NULL DEFAULT 0 CHECK (ratings_given >= 0),
  weight NUMERIC(5,3) NOT NULL DEFAULT 1.000 CHECK (weight BETWEEN 0.500 AND 5.000),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Sessions
CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (char_length(slug) BETWEEN 4 AND 80 AND slug ~ '^[a-z0-9-]+$'),
  host_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  forked_from_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 120),
  idea_one_liner TEXT NOT NULL CHECK (char_length(idea_one_liner) BETWEEN 5 AND 280),
  stack TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(stack) <= 15),
  status session_status NOT NULL DEFAULT 'idea',
  help_wanted_tags TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(help_wanted_tags) <= 12),
  visibility session_visibility NOT NULL DEFAULT 'public',
  preview_url TEXT,
  preview_approved BOOLEAN NOT NULL DEFAULT FALSE,
  preview_approved_at TIMESTAMPTZ,
  stuck_note TEXT CHECK (stuck_note IS NULL OR char_length(stuck_note) <= 500),
  stuck_since TIMESTAMPTZ,
  latest_snapshot_id UUID,
  viewer_count_approx INT NOT NULL DEFAULT 0,
  weighted_rating_avg NUMERIC(4,2) NOT NULL DEFAULT 0.00,
  rating_count INT NOT NULL DEFAULT 0,
  activity_score NUMERIC(12,4) NOT NULL DEFAULT 0.0000,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Scoped, hashed, revocable API tokens for Publisher CLI / Extension
CREATE TABLE IF NOT EXISTS public.api_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 64),
  token_prefix TEXT NOT NULL CHECK (char_length(token_prefix) BETWEEN 6 AND 16),
  token_hash TEXT NOT NULL UNIQUE, -- SHA-256 hex digest
  scopes TEXT[] NOT NULL DEFAULT ARRAY['snapshot:write', 'prompt:write']
    CHECK (scopes <@ ARRAY['snapshot:write', 'prompt:write', 'session:read']),
  last_used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Snapshots (image in CDN object storage OR sanitized DOM payload)
CREATE TABLE IF NOT EXISTS public.snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind snapshot_kind NOT NULL,
  storage_key TEXT, -- immutable hashed key e.g. snapshots/<session_id>/<sha256>.webp
  content_hash TEXT NOT NULL,
  image_width INT CHECK (image_width IS NULL OR image_width BETWEEN 1 AND 8192),
  image_height INT CHECK (image_height IS NULL OR image_height BETWEEN 1 AND 8192),
  dom_payload JSONB, -- sanitized serialized DOM metadata / snapshot
  note TEXT NOT NULL DEFAULT '' CHECK (char_length(note) <= 500),
  redaction_summary JSONB NOT NULL DEFAULT '{"redactedCount":0,"findings":[]}'::jsonb,
  exif_stripped BOOLEAN NOT NULL DEFAULT TRUE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (kind = 'image' AND storage_key IS NOT NULL) OR
    (kind = 'dom' AND dom_payload IS NOT NULL)
  )
);

ALTER TABLE public.sessions
  DROP CONSTRAINT IF EXISTS fk_sessions_latest_snapshot;
ALTER TABLE public.sessions
  ADD CONSTRAINT fk_sessions_latest_snapshot
  FOREIGN KEY (latest_snapshot_id) REFERENCES public.snapshots(id) ON DELETE SET NULL;

-- 6. Prompt Entries (redacted prompt text + outcome note)
CREATE TABLE IF NOT EXISTS public.prompt_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL DEFAULT 'cursor' CHECK (char_length(tool_name) BETWEEN 1 AND 40),
  redacted_prompt TEXT NOT NULL CHECK (char_length(redacted_prompt) BETWEEN 1 AND 12000),
  outcome_note TEXT NOT NULL DEFAULT '' CHECK (char_length(outcome_note) <= 1000),
  redaction_count INT NOT NULL DEFAULT 0 CHECK (redaction_count >= 0),
  redaction_findings JSONB NOT NULL DEFAULT '[]'::jsonb,
  host_reviewed BOOLEAN NOT NULL DEFAULT TRUE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Anchored Comments (threaded, anchored to snapshot region OR prompt entry)
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,
  anchor_type comment_anchor_type NOT NULL,
  snapshot_id UUID REFERENCES public.snapshots(id) ON DELETE CASCADE,
  prompt_entry_id UUID REFERENCES public.prompt_entries(id) ON DELETE CASCADE,
  -- Normalized coordinates [0..100] percentage on snapshot
  anchor_x NUMERIC(5,2) CHECK (anchor_x IS NULL OR (anchor_x >= 0 AND anchor_x <= 100)),
  anchor_y NUMERIC(5,2) CHECK (anchor_y IS NULL OR (anchor_y >= 0 AND anchor_y <= 100)),
  anchor_w NUMERIC(5,2) CHECK (anchor_w IS NULL OR (anchor_w >= 0 AND anchor_w <= 100)),
  anchor_h NUMERIC(5,2) CHECK (anchor_h IS NULL OR (anchor_h >= 0 AND anchor_h <= 100)),
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  resolved BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (anchor_type = 'snapshot_region' AND snapshot_id IS NOT NULL AND anchor_x IS NOT NULL AND anchor_y IS NOT NULL AND prompt_entry_id IS NULL) OR
    (anchor_type = 'prompt_entry' AND prompt_entry_id IS NOT NULL AND snapshot_id IS NULL)
  )
);

-- 8. Suggestions ("try this prompt" card with host accept/reject)
CREATE TABLE IF NOT EXISTS public.suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 120),
  suggested_prompt TEXT NOT NULL CHECK (char_length(suggested_prompt) BETWEEN 5 AND 6000),
  rationale TEXT NOT NULL DEFAULT '' CHECK (char_length(rationale) <= 800),
  status suggestion_status NOT NULL DEFAULT 'pending',
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Ratings (one per user per session, edits allowed, history kept)
CREATE TABLE IF NOT EXISTS public.ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  idea_score SMALLINT NOT NULL CHECK (idea_score BETWEEN 1 AND 5),
  ux_score SMALLINT NOT NULL CHECK (ux_score BETWEEN 1 AND 5),
  feasibility_score SMALLINT NOT NULL CHECK (feasibility_score BETWEEN 1 AND 5),
  polish_score SMALLINT NOT NULL CHECK (polish_score BETWEEN 1 AND 5),
  rater_weight NUMERIC(5,3) NOT NULL DEFAULT 1.000,
  note TEXT NOT NULL DEFAULT '' CHECK (char_length(note) <= 500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (session_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.rating_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rating_id UUID NOT NULL REFERENCES public.ratings(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  idea_score SMALLINT NOT NULL,
  ux_score SMALLINT NOT NULL,
  feasibility_score SMALLINT NOT NULL,
  polish_score SMALLINT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Whiteboard Document (persisted Yjs state + tldraw snapshot metadata)
CREATE TABLE IF NOT EXISTS public.whiteboard_docs (
  session_id UUID PRIMARY KEY REFERENCES public.sessions(id) ON DELETE CASCADE,
  yjs_state BYTEA,
  background_snapshot_id UUID REFERENCES public.snapshots(id) ON DELETE SET NULL,
  version BIGINT NOT NULL DEFAULT 1,
  active_editors_cap INT NOT NULL DEFAULT 50,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Stuck Mode Help Requests & Stack Match Notifications
CREATE TABLE IF NOT EXISTS public.help_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  host_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tags TEXT[] NOT NULL DEFAULT '{}',
  summary TEXT NOT NULL CHECK (char_length(summary) BETWEEN 5 AND 500),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. AI Session Recaps (cached, generated asynchronously)
CREATE TABLE IF NOT EXISTS public.session_recaps (
  session_id UUID PRIMARY KEY REFERENCES public.sessions(id) ON DELETE CASCADE,
  summary TEXT NOT NULL,
  key_pivots JSONB NOT NULL DEFAULT '[]'::jsonb,
  open_blockers JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_event_count INT NOT NULL DEFAULT 0,
  model_used TEXT NOT NULL DEFAULT 'extractive-v1',
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '15 minutes')
);

-- 13. Abuse Reports & Moderation Queue
CREATE TABLE IF NOT EXISTS public.abuse_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('session', 'snapshot', 'prompt_entry', 'comment', 'suggestion', 'user')),
  target_id UUID NOT NULL,
  reason TEXT NOT NULL CHECK (char_length(reason) BETWEEN 5 AND 500),
  status moderation_status NOT NULL DEFAULT 'open',
  moderator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  moderator_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Immutable Audit Log (token creation, visibility changes, deletions)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (action IN (
    'token.created', 'token.revoked',
    'session.visibility_changed', 'session.deleted', 'session.preview_approved',
    'snapshot.deleted', 'prompt.deleted', 'comment.deleted',
    'moderation.action'
  )),
  resource_type TEXT NOT NULL,
  resource_id UUID NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Idempotent Async Jobs Queue (image processing, AI recaps, deep scrub)
CREATE TABLE IF NOT EXISTS public.async_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type TEXT NOT NULL CHECK (job_type IN ('image.process', 'recap.generate', 'scrub.deep_scan', 'stuck.notify')),
  idempotency_key TEXT NOT NULL UNIQUE,
  payload JSONB NOT NULL,
  status async_job_status NOT NULL DEFAULT 'queued',
  attempts INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 5,
  last_error TEXT,
  run_after TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Rate Limit Buckets (Edge / Postgres fallback)
CREATE TABLE IF NOT EXISTS public.rate_limit_buckets (
  bucket_key TEXT PRIMARY KEY,
  tokens NUMERIC(10,3) NOT NULL,
  last_refill TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
