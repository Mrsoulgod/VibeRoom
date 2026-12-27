# VibeRoom Production Deployment Guide

## 1. Supabase (Database, Auth, Storage, Realtime)
1. Create a production Supabase project.
2. Run all migrations in `supabase/migrations/`:
   - `0001_initial_schema.sql`
   - `0002_rls_and_security.sql`
   - `0003_functions_triggers_indexes.sql`
   - `0004_storage_and_seed.sql`
3. Verify RLS live using `tests/security/rls_live_verify.sql` against your staging DB.
4. Enable PgBouncer transaction pooling (`DATABASE_POOL_URL`, port `6543`) for any server-side poolers.
5. Configure Supabase Auth Redirect URLs (`https://viberoom.dev/**`) and Turnstile Captcha protection.

## 2. Cloudflare Worker & Durable Objects (`apps/worker`)
1. Set secrets via Wrangler (never commit to `wrangler.toml`):
   ```bash
   cd apps/worker
   npx wrangler secret put SUPABASE_URL
   npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
   npx wrangler secret put SUPABASE_ANON_KEY
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put CSRF_HMAC_SECRET
   npx wrangler secret put AI_RECAP_API_KEY
   ```
2. Update `ALLOWED_ORIGINS` and `COOKIE_DOMAIN` in `apps/worker/wrangler.toml` to your production domain.
3. Deploy:
   ```bash
   npx wrangler deploy
   ```
4. Add a Cron Trigger in `wrangler.toml` (`[triggers] crons = ["* * * * *"]`) so `scheduled()` processes idempotent `async_jobs` (`recap.generate`, retries).

## 3. Static Frontend on Cloudflare Pages (`apps/web`)
1. Build command: `npm --workspace=@viberoom/shared run build && npm --workspace=@viberoom/web run build`
2. Output directory: `apps/web/dist`
3. Set build env vars:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_TURNSTILE_SITE_KEY`
   - `VITE_API_BASE_URL=https://api.viberoom.dev`
   - `VITE_WHITEBOARD_WS_URL=wss://api.viberoom.dev/ws/whiteboard`
4. Configure `_headers` / Cloudflare Transform Rules to send `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Strict-Transport-Security`.

## 4. Optional Standalone Yjs Sync Server (`apps/sync-server`)
If you prefer running Yjs outside Cloudflare Durable Objects (e.g., Fly.io / Railway / Docker):
- Deploy `apps/sync-server` behind TLS termination (`wss://`) with `SYNC_SERVER_PORT=4001`.
- Point `VITE_WHITEBOARD_WS_URL` at your sync server URL.
