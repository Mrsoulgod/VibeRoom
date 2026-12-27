import { describe, expect, it } from 'vitest';
import {
  generateApiToken,
  hasRequiredScope,
  isValidTokenFormat,
} from '../../apps/worker/src/security/tokens.js';
import { issueCsrfToken, verifyCsrfToken } from '../../apps/worker/src/security/csrf.js';
import { RateLimiterDO } from '../../apps/worker/src/security/rateLimit.js';

describe('API Tokens, CSRF & Rate Limiting', () => {
  it('generates scoped tokens hashed at rest with SHA-256', async () => {
    const { rawToken, tokenPrefix, tokenHash } = await generateApiToken();
    expect(isValidTokenFormat(rawToken)).toBe(true);
    expect(rawToken.startsWith(tokenPrefix)).toBe(true);
    expect(tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(tokenHash).not.toBe(rawToken);
    expect(hasRequiredScope(['snapshot:write'], 'snapshot:write')).toBe(true);
    expect(hasRequiredScope(['snapshot:write'], 'prompt:write')).toBe(false);
  });

  it('issues and verifies HMAC-signed CSRF tokens and rejects tampering', async () => {
    const secret = 'test-hmac-secret-32-bytes-minimum';
    const token = await issueCsrfToken(secret);
    expect(await verifyCsrfToken(secret, token, token)).toBe(true);
    expect(await verifyCsrfToken(secret, token, token + 'x')).toBe(false);
    expect(await verifyCsrfToken('wrong-secret', token, token)).toBe(false);
  });

  it('enforces token-bucket rate limits in RateLimiterDO', async () => {
    const limiter = new RateLimiterDO();
    for (let i = 0; i < 3; i++) {
      const res = await limiter.fetch(
        new Request('https://rl.internal/check?key=user:1&capacity=3&refill=0.01')
      );
      const data = (await res.json()) as { allowed: boolean };
      expect(data.allowed).toBe(true);
    }
    const blockedRes = await limiter.fetch(
      new Request('https://rl.internal/check?key=user:1&capacity=3&refill=0.01')
    );
    const blocked = (await blockedRes.json()) as { allowed: boolean; retryAfterSec: number };
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });
});
