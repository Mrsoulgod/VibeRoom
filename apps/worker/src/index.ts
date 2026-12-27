import {
  AbuseReportSchema,
  CreateApiTokenSchema,
  FeedQuerySchema,
  PublishDomSnapshotSchema,
  PublishPromptSchema,
  STRICT_CSP_HEADER,
  sanitizePlainText,
  scrubDomSnapshot,
  scrubSecrets,
  validateAndStripImage,
} from '@viberoom/shared';
import type { Env } from './types.js';
import {
  buildSecureCookie,
  isOriginAllowed,
  issueCsrfToken,
  parseCookies,
  verifyCsrfToken,
} from './security/csrf.js';
import { verifyTurnstile } from './security/turnstile.js';
import { RATE_POLICIES, checkRateLimit } from './security/rateLimit.js';
import { generateApiToken, hasRequiredScope, sha256BytesHex } from './security/tokens.js';
import {
  enqueueAsyncJob,
  supabaseServiceHeaders,
  verifyPublisherToken,
  verifySupabaseJwt,
} from './supabase.js';
import { generateSessionRecap, processPendingJobs } from './jobs/asyncProcessor.js';

export { WhiteboardRoomDO } from './durable/WhiteboardRoomDO.js';
export { SessionPresenceDO } from './durable/SessionPresenceDO.js';
export { RateLimiterDO } from './security/rateLimit.js';

function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim());
  const allowOrigin = allowed.includes(origin) ? origin : allowed[0] ?? '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-CSRF-Token, X-VibeRoom-Token, X-Turnstile-Token',
    'Content-Security-Policy': STRICT_CSP_HEADER,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };
}

function jsonResponse(
  data: unknown,
  request: Request,
  env: Env,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(request, env),
      ...extraHeaders,
    },
  });
}

function getBearer(request: Request): string | null {
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

function clientIp(request: Request): string {
  return request.headers.get('CF-Connecting-IP') ?? request.headers.get('X-Forwarded-For') ?? 'local';
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    if (!isOriginAllowed(request, env.ALLOWED_ORIGINS)) {
      return jsonResponse({ error: 'Origin not allowed' }, request, env, 403);
    }

    const url = new URL(request.url);
    const path = url.pathname;
    const ip = clientIp(request);

    try {
      // 1. Health check
      if (path === '/health') {
        return jsonResponse({ ok: true, service: 'viberoom-edge-gateway', ts: Date.now() }, request, env);
      }

      // 2. Issue CSRF cookie + header token
      if (path === '/api/csrf' && request.method === 'GET') {
        const token = await issueCsrfToken(env.CSRF_HMAC_SECRET || 'dev-csrf-secret');
        const cookie = buildSecureCookie('vbr_csrf', token, {
          maxAgeSec: 86400,
          domain: env.COOKIE_DOMAIN,
          isProd: env.ENVIRONMENT === 'production',
          httpOnly: true,
        });
        return jsonResponse({ csrfToken: token }, request, env, 200, {
          'Set-Cookie': cookie,
        });
      }

      // 3. Discovery Feed (CDN-cached, cursor-paginated)
      if (path === '/api/feed' && request.method === 'GET') {
        const rl = await checkRateLimit(env.RATE_LIMITER, `ip:${ip}`, RATE_POLICIES.guestRead);
        if (!rl.allowed) {
          return jsonResponse({ error: 'Rate limit exceeded' }, request, env, 429, {
            'Retry-After': String(rl.retryAfterSec),
          });
        }

        const parsed = FeedQuerySchema.safeParse(Object.fromEntries(url.searchParams.entries()));
        if (!parsed.success) {
          return jsonResponse({ error: parsed.error.flatten() }, request, env, 400);
        }

        const q = parsed.data;
        const filters = ['deleted_at=is.null', 'visibility=eq.public'];
        if (q.status) filters.push(`status=eq.${q.status}`);
        if (q.stack) filters.push(`stack=cs.{${encodeURIComponent(q.stack)}}`);
        if (q.help_wanted) filters.push(`help_wanted_tags=cs.{${encodeURIComponent(q.help_wanted)}}`);
        if (q.cursor) {
          filters.push(`created_at=lt.${encodeURIComponent(q.cursor)}`);
        }

        const order =
          q.sort === 'top_rated'
            ? 'weighted_rating_avg.desc,created_at.desc'
            : q.sort === 'recent'
              ? 'created_at.desc'
              : 'activity_score.desc,created_at.desc';

        const restUrl = `${env.SUPABASE_URL}/rest/v1/sessions?${filters.join('&')}&order=${order}&limit=${q.limit + 1}&select=id,slug,title,idea_one_liner,stack,status,help_wanted_tags,weighted_rating_avg,rating_count,activity_score,created_at,host_id,profiles!sessions_host_id_fkey(username,display_name,avatar_url)`;

        const res = await fetch(restUrl, { headers: supabaseServiceHeaders(env) });
        if (!res.ok) {
          return jsonResponse({ error: 'Failed to load feed' }, request, env, 502);
        }
        const rows = (await res.json()) as Array<{ created_at: string }>;
        const hasMore = rows.length > q.limit;
        const items = hasMore ? rows.slice(0, q.limit) : rows;
        const nextCursor = hasMore ? items[items.length - 1]?.created_at ?? null : null;

        return jsonResponse({ items, nextCursor }, request, env, 200, {
          'Cache-Control': 'public, max-age=15, s-maxage=30, stale-while-revalidate=60',
        });
      }

      // 4. Dry-run Secret Scrubbing Preview
      if (path === '/api/scrub/preview' && request.method === 'POST') {
        const body = (await request.json()) as { text?: string; kind?: 'prompt' | 'dom' };
        if (typeof body.text !== 'string') {
          return jsonResponse({ error: 'text field required' }, request, env, 400);
        }
        const res = body.kind === 'dom' ? scrubDomSnapshot(body.text) : scrubSecrets(body.text);
        return jsonResponse(res, request, env);
      }

      // 5. Create Scoped API Token (Host JWT + CSRF + Rate Limit)
      if (path === '/api/tokens' && request.method === 'POST') {
        const jwt = getBearer(request);
        const user = jwt ? await verifySupabaseJwt(env, jwt) : null;
        if (!user) return jsonResponse({ error: 'Unauthorized' }, request, env, 401);

        const cookies = parseCookies(request.headers.get('Cookie'));
        const csrfOk = await verifyCsrfToken(
          env.CSRF_HMAC_SECRET || 'dev-csrf-secret',
          cookies['vbr_csrf'],
          request.headers.get('X-CSRF-Token') ?? undefined
        );
        if (!csrfOk && env.ENVIRONMENT === 'production') {
          return jsonResponse({ error: 'Invalid CSRF token' }, request, env, 403);
        }

        const rl = await checkRateLimit(env.RATE_LIMITER, `user:${user.id}:token`, RATE_POLICIES.authAction);
        if (!rl.allowed) return jsonResponse({ error: 'Rate limit exceeded' }, request, env, 429);

        const parsed = CreateApiTokenSchema.safeParse(await request.json());
        if (!parsed.success) return jsonResponse({ error: parsed.error.flatten() }, request, env, 400);

        // Verify caller owns session
        const sessRes = await fetch(
          `${env.SUPABASE_URL}/rest/v1/sessions?id=eq.${parsed.data.session_id}&host_id=eq.${user.id}&deleted_at=is.null&select=id&limit=1`,
          { headers: supabaseServiceHeaders(env) }
        );
        const sessRows = (await sessRes.json()) as Array<{ id: string }>;
        if (!sessRows.length) return jsonResponse({ error: 'Forbidden: not session host' }, request, env, 403);

        const { rawToken, tokenPrefix, tokenHash } = await generateApiToken();
        const expiresAt = new Date(Date.now() + parsed.data.ttl_days * 86400 * 1000).toISOString();

        const insertRes = await fetch(`${env.SUPABASE_URL}/rest/v1/api_tokens`, {
          method: 'POST',
          headers: { ...supabaseServiceHeaders(env), Prefer: 'return=representation' },
          body: JSON.stringify({
            user_id: user.id,
            session_id: parsed.data.session_id,
            name: sanitizePlainText(parsed.data.name),
            token_prefix: tokenPrefix,
            token_hash: tokenHash,
            scopes: parsed.data.scopes,
            expires_at: expiresAt,
          }),
        });
        if (!insertRes.ok) return jsonResponse({ error: 'Failed to create token' }, request, env, 500);
        const created = (await insertRes.json()) as Array<Record<string, unknown>>;
        return jsonResponse({ token: rawToken, record: created[0] }, request, env, 201);
      }

      // 6. Publish Prompt Entry (Scoped API Token OR Host JWT + Mandatory Server Scrub)
      if (path === '/api/publish/prompt' && request.method === 'POST') {
        const pubTokenHeader = request.headers.get('X-VibeRoom-Token');
        const jwt = getBearer(request);

        let actorId: string | null = null;
        let scopedSessionId: string | null = null;
        let rlKey = `ip:${ip}`;

        if (pubTokenHeader) {
          const verified = await verifyPublisherToken(env, pubTokenHeader);
          if (!verified || !hasRequiredScope(verified.scopes, 'prompt:write')) {
            return jsonResponse({ error: 'Invalid or insufficient token scope' }, request, env, 401);
          }
          actorId = verified.userId;
          scopedSessionId = verified.sessionId;
          rlKey = `tok:${verified.id}`;
        } else if (jwt) {
          const user = await verifySupabaseJwt(env, jwt);
          if (!user) return jsonResponse({ error: 'Unauthorized' }, request, env, 401);
          actorId = user.id;
          rlKey = `user:${user.id}`;
        } else {
          return jsonResponse({ error: 'Authentication required' }, request, env, 401);
        }

        const rl = await checkRateLimit(env.RATE_LIMITER, rlKey, RATE_POLICIES.publisherToken);
        if (!rl.allowed) {
          return jsonResponse({ error: 'Rate limit exceeded' }, request, env, 429, {
            'Retry-After': String(rl.retryAfterSec),
          });
        }

        const parsed = PublishPromptSchema.safeParse(await request.json());
        if (!parsed.success) return jsonResponse({ error: parsed.error.flatten() }, request, env, 400);

        if (scopedSessionId && scopedSessionId !== parsed.data.session_id) {
          return jsonResponse({ error: 'Token is not scoped to this session' }, request, env, 403);
        }

        // Mandatory server-side scrubbing before persistence
        const scrubbedPrompt = scrubSecrets(parsed.data.prompt_text);
        const scrubbedOutcome = scrubSecrets(sanitizePlainText(parsed.data.outcome_note));

        const insertRes = await fetch(`${env.SUPABASE_URL}/rest/v1/prompt_entries`, {
          method: 'POST',
          headers: { ...supabaseServiceHeaders(env), Prefer: 'return=representation' },
          body: JSON.stringify({
            session_id: parsed.data.session_id,
            author_id: actorId,
            tool_name: sanitizePlainText(parsed.data.tool_name),
            redacted_prompt: scrubbedPrompt.redactedText,
            outcome_note: scrubbedOutcome.redactedText,
            redaction_count: scrubbedPrompt.findings.length + scrubbedOutcome.findings.length,
            redaction_findings: scrubbedPrompt.findings,
            host_reviewed: parsed.data.host_reviewed,
          }),
        });
        if (!insertRes.ok) return jsonResponse({ error: 'Failed to store prompt' }, request, env, 500);
        const rows = (await insertRes.json()) as Array<{ id: string }>;

        // Enqueue async AI recap regeneration (idempotent per minute bucket)
        const minuteBucket = Math.floor(Date.now() / 60_000);
        ctx.waitUntil(
          enqueueAsyncJob(
            env,
            'recap.generate',
            `recap:${parsed.data.session_id}:${minuteBucket}`,
            { session_id: parsed.data.session_id }
          )
        );

        return jsonResponse(
          {
            entry: rows[0],
            redactionCount: scrubbedPrompt.findings.length,
            findings: scrubbedPrompt.findings,
          },
          request,
          env,
          201
        );
      }

      // 7. Publish Snapshot (Image w/ Magic-Byte + EXIF Strip OR Sanitized DOM)
      if (path === '/api/publish/snapshot' && request.method === 'POST') {
        const pubTokenHeader = request.headers.get('X-VibeRoom-Token');
        const jwt = getBearer(request);
        let actorId: string | null = null;
        let scopedSessionId: string | null = null;
        let rlKey = `ip:${ip}`;

        if (pubTokenHeader) {
          const verified = await verifyPublisherToken(env, pubTokenHeader);
          if (!verified || !hasRequiredScope(verified.scopes, 'snapshot:write')) {
            return jsonResponse({ error: 'Invalid or insufficient token scope' }, request, env, 401);
          }
          actorId = verified.userId;
          scopedSessionId = verified.sessionId;
          rlKey = `tok:${verified.id}`;
        } else if (jwt) {
          const user = await verifySupabaseJwt(env, jwt);
          if (!user) return jsonResponse({ error: 'Unauthorized' }, request, env, 401);
          actorId = user.id;
          rlKey = `user:${user.id}`;
        } else {
          return jsonResponse({ error: 'Authentication required' }, request, env, 401);
        }

        const rl = await checkRateLimit(env.RATE_LIMITER, rlKey, RATE_POLICIES.publisherToken);
        if (!rl.allowed) return jsonResponse({ error: 'Rate limit exceeded' }, request, env, 429);

        const contentType = request.headers.get('Content-Type') ?? '';
        if (contentType.includes('multipart/form-data')) {
          const form = await request.formData();
          const sessionId = String(form.get('session_id') ?? '');
          const note = sanitizePlainText(String(form.get('note') ?? ''));
          const file = form.get('image');

          if (!sessionId || !(file instanceof File)) {
            return jsonResponse({ error: 'session_id and image file are required' }, request, env, 400);
          }
          if (scopedSessionId && scopedSessionId !== sessionId) {
            return jsonResponse({ error: 'Token not scoped to this session' }, request, env, 403);
          }

          const rawBytes = new Uint8Array(await file.arrayBuffer());
          const validated = validateAndStripImage(rawBytes);
          const contentHash = await sha256BytesHex(validated.bytes);
          const storageKey = `${sessionId}/${contentHash}.${validated.ext}`;

          // Upload stripped image to private Supabase Storage bucket
          const uploadRes = await fetch(
            `${env.SUPABASE_URL}/storage/v1/object/snapshots/${storageKey}`,
            {
              method: 'POST',
              headers: {
                apikey: env.SUPABASE_SERVICE_ROLE_KEY,
                Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
                'Content-Type': validated.mime,
                'x-upsert': 'true',
              },
              body: new Uint8Array(validated.bytes).buffer as ArrayBuffer,
            }
          );
          if (!uploadRes.ok) {
            return jsonResponse({ error: 'Failed to store snapshot image' }, request, env, 502);
          }

          const scrubbedNote = scrubSecrets(note);
          const snapRes = await fetch(`${env.SUPABASE_URL}/rest/v1/snapshots`, {
            method: 'POST',
            headers: { ...supabaseServiceHeaders(env), Prefer: 'return=representation' },
            body: JSON.stringify({
              session_id: sessionId,
              author_id: actorId,
              kind: 'image',
              storage_key: storageKey,
              content_hash: contentHash,
              image_width: validated.width,
              image_height: validated.height,
              note: scrubbedNote.redactedText,
              exif_stripped: validated.exifStripped,
              redaction_summary: {
                redactedCount: scrubbedNote.findings.length,
                removedMetadataSegments: validated.removedMetadataSegments,
              },
            }),
          });
          if (!snapRes.ok) return jsonResponse({ error: 'Failed to save snapshot record' }, request, env, 500);
          const snaps = (await snapRes.json()) as Array<{ id: string }>;
          const createdSnap = snaps[0];

          if (createdSnap) {
            await fetch(`${env.SUPABASE_URL}/rest/v1/sessions?id=eq.${sessionId}`, {
              method: 'PATCH',
              headers: supabaseServiceHeaders(env),
              body: JSON.stringify({ latest_snapshot_id: createdSnap.id }),
            });
          }

          return jsonResponse(
            {
              snapshot: createdSnap,
              exifStripped: validated.exifStripped,
              removedMetadataSegments: validated.removedMetadataSegments,
            },
            request,
            env,
            201
          );
        }

        // JSON DOM snapshot
        const parsed = PublishDomSnapshotSchema.safeParse(await request.json());
        if (!parsed.success) return jsonResponse({ error: parsed.error.flatten() }, request, env, 400);
        if (scopedSessionId && scopedSessionId !== parsed.data.session_id) {
          return jsonResponse({ error: 'Token not scoped to this session' }, request, env, 403);
        }

        const scrubbedDom = scrubDomSnapshot(parsed.data.dom_html);
        const contentHash = await sha256BytesHex(new TextEncoder().encode(scrubbedDom.redactedText));
        const snapRes = await fetch(`${env.SUPABASE_URL}/rest/v1/snapshots`, {
          method: 'POST',
          headers: { ...supabaseServiceHeaders(env), Prefer: 'return=representation' },
          body: JSON.stringify({
            session_id: parsed.data.session_id,
            author_id: actorId,
            kind: 'dom',
            content_hash: contentHash,
            dom_payload: {
              html: scrubbedDom.redactedText,
              url: parsed.data.url ?? null,
              viewport: parsed.data.viewport ?? null,
            },
            note: scrubSecrets(sanitizePlainText(parsed.data.note)).redactedText,
            redaction_summary: {
              redactedCount: scrubbedDom.findings.length,
              findings: scrubbedDom.findings,
            },
          }),
        });
        if (!snapRes.ok) return jsonResponse({ error: 'Failed to save DOM snapshot' }, request, env, 500);
        const snaps = (await snapRes.json()) as Array<{ id: string }>;
        return jsonResponse({ snapshot: snaps[0], redactionCount: scrubbedDom.findings.length }, request, env, 201);
      }

      // 8. CDN-cached immutable snapshot proxy with signed URL backing
      if (path.startsWith('/api/snapshots/image/') && request.method === 'GET') {
        const storageKey = decodeURIComponent(path.replace('/api/snapshots/image/', ''));
        if (!storageKey || storageKey.includes('..')) {
          return jsonResponse({ error: 'Invalid key' }, request, env, 400);
        }

        const signRes = await fetch(
          `${env.SUPABASE_URL}/storage/v1/object/sign/snapshots/${storageKey}`,
          {
            method: 'POST',
            headers: supabaseServiceHeaders(env),
            body: JSON.stringify({ expiresIn: 300 }),
          }
        );
        if (!signRes.ok) return jsonResponse({ error: 'Snapshot not found' }, request, env, 404);
        const { signedURL } = (await signRes.json()) as { signedURL: string };
        const imgRes = await fetch(`${env.SUPABASE_URL}/storage/v1${signedURL}`);
        if (!imgRes.ok) return jsonResponse({ error: 'Image unavailable' }, request, env, 404);

        return new Response(imgRes.body, {
          status: 200,
          headers: {
            'Content-Type': imgRes.headers.get('Content-Type') ?? 'image/png',
            'Cache-Control': 'public, max-age=31536000, immutable',
            'X-Content-Type-Options': 'nosniff',
            ...corsHeaders(request, env),
          },
        });
      }

      // 9. AI Session Recap (cached read / async trigger)
      const recapMatch = path.match(/^\/api\/recap\/([0-9a-f-]{36})$/);
      if (recapMatch) {
        const sessionId = recapMatch[1]!;
        if (request.method === 'GET') {
          const res = await fetch(
            `${env.SUPABASE_URL}/rest/v1/session_recaps?session_id=eq.${sessionId}&limit=1`,
            { headers: supabaseServiceHeaders(env) }
          );
          const rows = (await res.json()) as Array<{ expires_at: string }>;
          if (!rows.length || new Date(rows[0]!.expires_at).getTime() < Date.now()) {
            ctx.waitUntil(generateSessionRecap(env, sessionId));
          }
          return jsonResponse({ recap: rows[0] ?? null }, request, env, 200, {
            'Cache-Control': 'public, max-age=30, s-maxage=60',
          });
        }
        if (request.method === 'POST') {
          await generateSessionRecap(env, sessionId);
          return jsonResponse({ queued: true }, request, env, 202);
        }
      }

      // 10. Abuse Reporting (Turnstile + Rate Limited)
      if (path === '/api/reports' && request.method === 'POST') {
        const jwt = getBearer(request);
        const user = jwt ? await verifySupabaseJwt(env, jwt) : null;
        if (!user) return jsonResponse({ error: 'Unauthorized' }, request, env, 401);

        const rl = await checkRateLimit(env.RATE_LIMITER, `user:${user.id}:report`, RATE_POLICIES.authAction);
        if (!rl.allowed) return jsonResponse({ error: 'Rate limit exceeded' }, request, env, 429);

        const turnstile = await verifyTurnstile(
          env.TURNSTILE_SECRET_KEY,
          request.headers.get('X-Turnstile-Token') ?? undefined,
          ip
        );
        if (!turnstile.success) {
          return jsonResponse({ error: 'Turnstile verification failed' }, request, env, 403);
        }

        const parsed = AbuseReportSchema.safeParse(await request.json());
        if (!parsed.success) return jsonResponse({ error: parsed.error.flatten() }, request, env, 400);

        const res = await fetch(`${env.SUPABASE_URL}/rest/v1/abuse_reports`, {
          method: 'POST',
          headers: supabaseServiceHeaders(env),
          body: JSON.stringify({
            reporter_id: user.id,
            target_type: parsed.data.target_type,
            target_id: parsed.data.target_id,
            reason: sanitizePlainText(parsed.data.reason),
          }),
        });
        if (!res.ok) return jsonResponse({ error: 'Failed to submit report' }, request, env, 500);
        return jsonResponse({ reported: true }, request, env, 201);
      }

      // 11. Whiteboard Yjs WebSocket -> WhiteboardRoomDO
      const wbMatch = path.match(/^\/ws\/whiteboard\/([0-9a-f-]{36})$/);
      if (wbMatch) {
        const sessionId = wbMatch[1]!;
        const id = env.WHITEBOARD_ROOM.idFromName(sessionId);
        const stub = env.WHITEBOARD_ROOM.get(id);
        const forwardUrl = new URL(request.url);
        forwardUrl.searchParams.set('sessionId', sessionId);
        return stub.fetch(new Request(forwardUrl.toString(), request));
      }

      // 12. Sharded Presence & Comment Fan-out -> SessionPresenceDO
      const presMatch = path.match(/^\/(?:ws|api)\/presence\/([0-9a-f-]{36})(?:\/(poll|broadcast))?$/);
      if (presMatch) {
        const sessionId = presMatch[1]!;
        const id = env.SESSION_PRESENCE.idFromName(sessionId);
        const stub = env.SESSION_PRESENCE.get(id);
        return stub.fetch(request);
      }

      return jsonResponse({ error: 'Not found' }, request, env, 404);
    } catch (err) {
      return jsonResponse(
        { error: err instanceof Error ? err.message : 'Internal server error' },
        request,
        env,
        500
      );
    }
  },

  async scheduled(_event: ScheduledEvent, env: Env): Promise<void> {
    await processPendingJobs(env, 20);
  },
};
