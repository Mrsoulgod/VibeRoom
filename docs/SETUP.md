# VibeRoom Local Setup Guide

## Prerequisites
- Node.js 20+ (tested on Node 24)
- Supabase project (free tier) or local Supabase CLI (`supabase start`)
- Cloudflare Wrangler CLI (for Worker + Durable Objects local dev)

## 1. Install Dependencies & Build Shared Core
```bash
npm install
npm --workspace=@viberoom/shared run build
```

## 2. Configure Environment
1. Copy `.env.example` to `.env` (and `apps/web/.env.local` with `VITE_*` variables).
2. Configure OAuth (GitHub/Google) and Magic Link Email in your Supabase Dashboard under **Authentication -> Providers**.
3. Apply the SQL migrations in order (`supabase/migrations/0001_initial_schema.sql` through `0004_storage_and_seed.sql`):
   ```bash
   supabase db push
   ```
   Or paste them into the Supabase SQL Editor.

## 3. Run Local Services
Open 3 terminals (or run only the web app in Demo Mode):
```bash
# Terminal 1: React + Vite frontend (http://localhost:5173)
npm run dev:web

# Terminal 2: Cloudflare Worker Edge Gateway (http://localhost:8787)
npm run dev:worker

# Terminal 3: Standalone Yjs Sync Server if not using Wrangler DO (ws://localhost:4001)
npm run dev:sync
```

## 4. Publisher CLI Usage
1. Host a session in the UI and mint a scoped token (`vbr_...`).
2. Watch a local capture/prompt folder:
   ```bash
   npm --workspace=@viberoom/publisher-cli run build
   node packages/publisher-cli/dist/cli.js watch --session <SESSION_UUID> --token <vbr_...> --dir ./captures
   ```

## 5. Run Tests
```bash
npm test
npm run typecheck
```
