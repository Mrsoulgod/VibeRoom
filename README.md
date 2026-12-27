# VibeRoom

**A collaboration layer for vibe coders.** Build in Cursor, Claude Code, Lovable, or Windsurf — publish scrubbed snapshots, prompt timelines, and live previews to VibeRoom so others can view, discuss, whiteboard, rate, fork, and help when you're stuck.

## Folder Structure

```text
VibeRoom/
├── apps/
│   ├── web/                     # React + Vite + TS + Tailwind + tldraw + Yjs SPA
│   ├── worker/                  # Cloudflare Worker Edge Gateway + Durable Objects
│   │   └── src/
│   │       ├── durable/         # WhiteboardRoomDO (cap 50), SessionPresenceDO (polling fallback)
│   │       ├── jobs/            # Idempotent async queue (AI recaps, retries)
│   │       └── security/        # CSRF, Turnstile, SHA-256 tokens, RateLimiterDO
│   └── sync-server/             # Optional standalone Node Yjs WebSocket server
├── packages/
│   ├── shared/                  # Zod schemas, secret scrubbing pipeline, EXIF stripper, CSP/URL validation
│   ├── publisher-cli/           # Meaningful-change file/prompt watcher CLI (`viberoom`)
│   └── publisher-extension/     # Chrome MV3 extension for DOM/screenshot capture + redaction preview
├── supabase/
│   └── migrations/              # Postgres schema, deny-by-default RLS, triggers, indexes, Storage policies
├── load-tests/k6/               # 10k viewers, 500 writers, 50 whiteboard editors k6 suite
├── tests/security/              # Vitest security suite + live Postgres RLS verification SQL
└── docs/                        # Architecture, Threat Model, Load Test Plan, Setup & Deployment guides
```

## Documentation
- [Architecture & Decision Notes](docs/ARCHITECTURE.md)
- [Threat Model Checklist](docs/THREAT_MODEL.md)
- [Setup Guide](docs/SETUP.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [k6 Load Test Plan](docs/LOAD_TEST_PLAN.md)
