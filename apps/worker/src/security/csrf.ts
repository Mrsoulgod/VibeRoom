const encoder = new TextEncoder();

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

function toBase64Url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function issueCsrfToken(secret: string): Promise<string> {
  const nonceBytes = new Uint8Array(16);
  crypto.getRandomValues(nonceBytes);
  const nonce = toBase64Url(nonceBytes);
  const timestamp = Math.floor(Date.now() / 1000).toString(36);
  const payload = `${nonce}.${timestamp}`;
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return `${payload}.${toBase64Url(sig)}`;
}

export async function verifyCsrfToken(
  secret: string,
  cookieToken: string | undefined,
  headerToken: string | undefined,
  maxAgeSec = 86400
): Promise<boolean> {
  if (!cookieToken || !headerToken) return false;
  if (!timingSafeEqual(cookieToken, headerToken)) return false;

  const parts = cookieToken.split('.');
  if (parts.length !== 3) return false;
  const [nonce, ts36, sigB64] = parts;
  if (!nonce || !ts36 || !sigB64) return false;

  const ts = parseInt(ts36, 36);
  if (!Number.isFinite(ts)) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (nowSec - ts > maxAgeSec || ts > nowSec + 60) return false;

  const payload = `${nonce}.${ts36}`;
  const key = await importHmacKey(secret);
  const expectedSig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return timingSafeEqual(sigB64, toBase64Url(expectedSig));
}

export function buildSecureCookie(
  name: string,
  value: string,
  options: { maxAgeSec: number; domain?: string; isProd?: boolean; httpOnly?: boolean }
): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${options.maxAgeSec}`,
    'SameSite=Lax',
  ];
  if (options.httpOnly !== false) parts.push('HttpOnly');
  if (options.isProd) parts.push('Secure');
  if (options.domain && options.domain !== 'localhost') {
    parts.push(`Domain=${options.domain}`);
  }
  return parts.join('; ');
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  if (!cookieHeader) return {};
  const out: Record<string, string> = {};
  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    const v = pair.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

export function isOriginAllowed(request: Request, allowedOriginsCsv: string): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true; // Non-browser CLI or same-origin navigation without Origin
  const allowed = allowedOriginsCsv
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return allowed.includes(origin);
}
