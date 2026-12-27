# VibeRoom Load Test Plan (k6)

## Targets & Capacity Budget
1. **10,000 Concurrent Viewers** (`load-tests/k6/10k-viewers.js`)
   - CDN-cached discovery feed (`s-maxage=30`, `stale-while-revalidate=60`) absorbs >98% of read traffic at Cloudflare edge.
   - Immutable snapshot images (`max-age=31536000, immutable`) serve directly from CDN cache.
   - `SessionPresenceDO` caps live WebSocket connections at 250 per room and returns `{ mode: "polling", pollIntervalMs: 10000 }` with HTTP 503/poll fallback for overflow viewers, keeping p95 < 250ms.
2. **500 Concurrent Writers** (`load-tests/k6/500-writers.js`)
   - Worker routes write bursts through `RateLimiterDO` (20 burst / 0.35 req/sec per token, 30 burst / 0.5 req/sec per user) and PgBouncer transaction pooling (`DATABASE_POOL_URL`).
   - Async AI recaps & deep scans enqueue into `async_jobs` with 1-minute idempotency buckets so 500 writes never trigger 500 redundant LLM calls.
3. **Whiteboard Room with 50 Editors** (`load-tests/k6/whiteboard-50-editors.js`)
   - `WhiteboardRoomDO` (or `apps/sync-server`) isolates Yjs CRDT frames from Postgres.
   - Enforces `MAX_EDITORS = 50`; connections 51–55 are automatically downgraded to read-only SyncStep1 consumers so CRDT state remains bounded.

## How to Run Locally / Against Staging
```bash
# 1. Start Worker + Sync Server locally
npm --workspace=@viberoom/worker run dev
npm --workspace=@viberoom/sync-server run dev

# 2. Execute k6 scenarios
k6 run -e API_BASE_URL=http://localhost:8787 load-tests/k6/10k-viewers.js
k6 run -e API_BASE_URL=http://localhost:8787 -e VIBEROOM_TOKEN=vbr_... load-tests/k6/500-writers.js
k6 run -e WHITEBOARD_WS_URL=ws://localhost:4001 load-tests/k6/whiteboard-50-editors.js
```

> **Note on Observed Results:** Live load tests against production infrastructure have not been executed in this local build environment (no live Supabase/Cloudflare/k6 cluster attached). Record your staging run metrics (`http_req_duration p95/p99`, `http_req_failed`, `ws_connecting`, and DO memory) here after running against staging.
