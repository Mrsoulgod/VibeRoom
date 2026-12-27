export interface TurnstileResult {
  success: boolean;
  errorCodes?: string[];
}

const TEST_SECRET_PASS = '1x0000000000000000000000000000000AA';

/**
 * Verifies a Cloudflare Turnstile response token server-side.
 */
export async function verifyTurnstile(
  secretKey: string,
  token: string | undefined,
  remoteIp: string | null
): Promise<TurnstileResult> {
  if (!secretKey) {
    // Only skip if Turnstile is intentionally unconfigured in local dev
    return { success: true };
  }
  if (!token) {
    return { success: false, errorCodes: ['missing-input-response'] };
  }
  if (secretKey === TEST_SECRET_PASS && token === 'XXXX.DUMMY.TOKEN.XXXX') {
    return { success: true };
  }

  const form = new URLSearchParams();
  form.set('secret', secretKey);
  form.set('response', token);
  if (remoteIp) form.set('remoteip', remoteIp);

  const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  });

  if (!resp.ok) {
    return { success: false, errorCodes: ['turnstile-network-error'] };
  }

  const data = (await resp.json()) as { success: boolean; 'error-codes'?: string[] };
  return {
    success: Boolean(data.success),
    errorCodes: data['error-codes'],
  };
}
