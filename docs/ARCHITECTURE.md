# VibeRoom Architecture & Decision Notes

## 1. System Architecture Diagram

```mermaid
flowchart LR
  subgraph Client["Browser / Clients"]
    Guest["Guest Viewer (No Login)"]
    Authed["Authed Reviewer / Host"]
    CLI["Publisher CLI / Browser Ext"]
  end

  subgraph Edge["Cloudflare Edge & CDN"]
    CDN["Cloudflare CDN (Static SPA + Immutable Snapshots)"]
    Worker["Cloudflare Worker API Gateway"]
    Turnstile["Cloudflare Turnstile"]
    DO_WB["Durable Object: WhiteboardRoomDO (Yjs CRDT, cap 50 editors)"]
    DO_Pres["Durable Object: SessionPresenceDO (Sharded Fan-out + Polling Fallback)"]
    Queue["Cloudflare Queue / Async Jobs"]
  end

  subgraph Data["Supabase / Core Data Plane"]
    Auth["Supabase Auth (OAuth + Magic Link)"]
    PgBouncer["PgBouncer Connection Pool"]
    PG["Postgres 16 (Strict RLS, Cursor Pagination, Audit Log)"]
    Storage["Object Storage / R2 (Private Bucket, Signed URLs, EXIF Stripped)"]
    RT["Supabase Realtime / Redis PubSub (Comments & Presence)"]
  end

  Guest --> CDN
  Authed --> CDN
  Authed --> Turnstile
  Authed --> Worker
  CLI -->|"Scoped SHA-256 Token"| Worker

  Worker -->|"Rate Limit / CSRF / Scrub"| PgBouncer
  PgBouncer --> PG
  Worker -->|"Magic Bytes + EXIF Strip"| Storage
  Worker --> Queue
  Queue --> PG

  Authed <-->|"WebSocket (Yjs)"| DO_WB
  DO_WB -->|"Periodic Snapshot"| PG
  Authed <-->|"WebSocket / Polling Fallback"| DO_Pres
  Authed <-->|"Comments Realtime"| RT
  Authed --> Auth
```

## 2. Key Architectural Decisions & Trade-offs

| Area | Decision | Why (Scale & Free-Tier Fit) |
| :--- | :--- | :--- |
| **Static Frontend & Snapshots on CDN** | Vite React SPA on Cloudflare Pages; snapshots stored with SHA-256 content-addressed keys (`snapshots/<session_id>/<hash>.<ext>`) and `Cache-Control: public, max-age=31536000, immutable` via signed CDN proxy. | Absorbs 10,000 concurrent viewers at near-zero origin cost without hitting Postgres or Storage egress limits. |
| **Realtime Scoping & Backpressure** | Realtime WebSockets **only** for comments, presence, and Yjs whiteboard. Discovery feed, ratings, recaps, and replay use short-TTL cached reads (15–30s `s-maxage`) and cursor pagination. | Prevents connection storms. `SessionPresenceDO` caps active WebSocket subscribers per room (e.g. 250) and returns `mode: "polling"` (`10s` interval) when overloaded so the room never crashes. |
| **Whiteboard (Yjs + tldraw + DO/Sync Server)** | Yjs CRDT synced via `WhiteboardRoomDO` (Cloudflare Durable Objects) in production, or standalone `apps/sync-server` (`ws` + `y-protocols` + Redis) for local/Docker dev. Hard cap of 50 concurrent editors; late/excess users get read-only canvas + snapshot view. | Isolates high-frequency CRDT frames from Postgres. Snapshots persist periodically and on room idle. |
| **Secret Scrubbing Before Public Persistence** | Two-stage pipeline: (1) local CLI/browser dry-run showing a **Redaction Preview** to the host before upload; (2) mandatory server-side Worker re-scrub using regex + Shannon entropy detection before `INSERT`. | Defense-in-depth: even if a client is modified or bypasses the CLI preview, raw API keys, `.env` secrets, and JWTs never land in Postgres. |
| **Unlisted Session Privacy** | `sessions` RLS `SELECT` only exposes `visibility = 'public'` (or owner/moderator). `unlisted` sessions are fetched exclusively via `get_session_by_slug(p_slug)` `SECURITY DEFINER` RPC. | Prevents `SELECT * FROM sessions` enumeration of unlisted rooms while keeping direct share links fast and guest-accessible. |
| **Sandboxed Live Previews** | Host must explicitly approve `preview_url` (`preview_approved = TRUE`, logged to `audit_logs`). Rendered in an `<iframe sandbox="allow-scripts" referrerPolicy="no-referrer">` without `allow-same-origin` or `allow-top-navigation`. | Eliminates session-hijacking XSS, storage theft, and top-level phishing redirects from third-party vibe-coded previews. |
| **Database Scaling** | PgBouncer transaction pooling, composite `(session_id, created_at)` indexes, keyset/cursor pagination only (no `OFFSET`), and read-replica routing for feed/recaps. | Keeps Postgres CPU flat under 10k readers + 500 concurrent writers. |
| **Async Queue & Idempotency** | `async_jobs` table / Cloudflare Queue with unique `idempotency_key`, exponential backoff, and dead-letter status for image processing, AI recaps, and stuck-mode matching. | Keeps request latency < 100ms p95 and avoids duplicate AI API spend. |
