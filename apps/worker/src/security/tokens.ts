const encoder = new TextEncoder();

export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  const bytes = new Uint8Array(buf);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function sha256BytesHex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const buf = await crypto.subtle.digest('SHA-256', copy.buffer);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

function randomBase64Url(numBytes: number): string {
  const bytes = new Uint8Array(numBytes);
  crypto.getRandomValues(bytes);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Generates a scoped VibeRoom publisher API token.
 * Raw token is returned ONCE to the creator; only SHA-256 hash is stored in DB.
 */
export async function generateApiToken(): Promise<{
  rawToken: string;
  tokenPrefix: string;
  tokenHash: string;
}> {
  const prefixBody = randomBase64Url(6);
  const secretBody = randomBase64Url(24);
  const tokenPrefix = `vbr_${prefixBody}`;
  const rawToken = `${tokenPrefix}_${secretBody}`;
  const tokenHash = await sha256Hex(rawToken);
  return { rawToken, tokenPrefix, tokenHash };
}

export function isValidTokenFormat(token: string): boolean {
  return /^vbr_[A-Za-z0-9_-]{6,12}_[A-Za-z0-9_-]{24,}$/.test(token);
}

export function hasRequiredScope(scopes: string[], required: string): boolean {
  return scopes.includes(required);
}
