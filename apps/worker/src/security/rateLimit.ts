export interface RateLimitConfig {
  capacity: number;
  refillPerSec: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export const RATE_POLICIES = {
  guestRead: { capacity: 120, refillPerSec: 4 },
  authedWrite: { capacity: 30, refillPerSec: 0.5 },
  publisherToken: { capacity: 20, refillPerSec: 0.35 },
  authAction: { capacity: 10, refillPerSec: 0.1 },
} satisfies Record<string, RateLimitConfig>;

/**
 * Token-bucket rate limiter Durable Object.
 * Sharded by subject key (ip:<addr>, user:<id>, tok:<prefix>).
 */
export class RateLimiterDO implements DurableObject {
  private tokens = new Map<string, { count: number; lastRefillMs: number }>();

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const key = url.searchParams.get('key') ?? 'default';
    const capacity = Number(url.searchParams.get('capacity') ?? '30');
    const refillPerSec = Number(url.searchParams.get('refill') ?? '0.5');

    const now = Date.now();
    const existing = this.tokens.get(key) ?? { count: capacity, lastRefillMs: now };
    const elapsedSec = Math.max(0, (now - existing.lastRefillMs) / 1000);
    const refilled = Math.min(capacity, existing.count + elapsedSec * refillPerSec);

    if (refilled < 1) {
      this.tokens.set(key, { count: refilled, lastRefillMs: now });
      const retryAfterSec = Math.ceil((1 - refilled) / Math.max(0.01, refillPerSec));
      return Response.json({
        allowed: false,
        remaining: 0,
        retryAfterSec,
      } satisfies RateLimitDecision);
    }

    const remaining = refilled - 1;
    this.tokens.set(key, { count: remaining, lastRefillMs: now });

    // Prevent unbounded map growth inside DO
    if (this.tokens.size > 5000) {
      const oldestKey = this.tokens.keys().next().value;
      if (oldestKey) this.tokens.delete(oldestKey);
    }

    return Response.json({
      allowed: true,
      remaining: Math.floor(remaining),
      retryAfterSec: 0,
    } satisfies RateLimitDecision);
  }
}

export async function checkRateLimit(
  namespace: DurableObjectNamespace | undefined,
  key: string,
  policy: RateLimitConfig
): Promise<RateLimitDecision> {
  if (!namespace) {
    return { allowed: true, remaining: policy.capacity, retryAfterSec: 0 };
  }
  const id = namespace.idFromName(key);
  const stub = namespace.get(id);
  const res = await stub.fetch(
    `https://ratelimit.internal/check?key=${encodeURIComponent(key)}&capacity=${policy.capacity}&refill=${policy.refillPerSec}`
  );
  return (await res.json()) as RateLimitDecision;
}
