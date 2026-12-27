import type { AuthedUser, Env, VerifiedApiToken } from './types.js';
import { isValidTokenFormat, sha256Hex } from './security/tokens.js';

export function supabaseServiceHeaders(env: Env): Record<string, string> {
  return {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json',
  };
}

export async function verifySupabaseJwt(env: Env, jwt: string): Promise<AuthedUser | null> {
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: env.SUPABASE_ANON_KEY ?? env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${jwt}`,
    },
  });
  if (!res.ok) return null;
  const user = (await res.json()) as { id?: string; email?: string; role?: string };
  if (!user.id) return null;
  return { id: user.id, email: user.email, role: user.role ?? 'authenticated' };
}

export async function verifyPublisherToken(
  env: Env,
  rawToken: string
): Promise<VerifiedApiToken | null> {
  if (!isValidTokenFormat(rawToken)) return null;
  const tokenHash = await sha256Hex(rawToken);
  const nowIso = new Date().toISOString();

  const url = `${env.SUPABASE_URL}/rest/v1/api_tokens?token_hash=eq.${tokenHash}&revoked_at=is.null&expires_at=gt.${encodeURIComponent(nowIso)}&select=id,user_id,session_id,scopes&limit=1`;
  const res = await fetch(url, { headers: supabaseServiceHeaders(env) });
  if (!res.ok) return null;
  const rows = (await res.json()) as Array<{
    id: string;
    user_id: string;
    session_id: string;
    scopes: string[];
  }>;
  const row = rows[0];
  if (!row) return null;

  // Update last_used_at asynchronously
  await fetch(`${env.SUPABASE_URL}/rest/v1/api_tokens?id=eq.${row.id}`, {
    method: 'PATCH',
    headers: supabaseServiceHeaders(env),
    body: JSON.stringify({ last_used_at: nowIso }),
  }).catch(() => undefined);

  return {
    id: row.id,
    userId: row.user_id,
    sessionId: row.session_id,
    scopes: row.scopes,
  };
}

export async function enqueueAsyncJob(
  env: Env,
  jobType: 'image.process' | 'recap.generate' | 'scrub.deep_scan' | 'stuck.notify',
  idempotencyKey: string,
  payload: Record<string, unknown>
): Promise<void> {
  await fetch(`${env.SUPABASE_URL}/rest/v1/async_jobs`, {
    method: 'POST',
    headers: {
      ...supabaseServiceHeaders(env),
      Prefer: 'resolution=ignore-duplicates',
    },
    body: JSON.stringify({
      job_type: jobType,
      idempotency_key: idempotencyKey,
      payload,
      status: 'queued',
    }),
  });
}
