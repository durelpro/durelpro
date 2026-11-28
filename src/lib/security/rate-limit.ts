export interface RateLimitResult {
  readonly allowed: boolean;
  readonly limit: number;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

interface BucketEntry {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  zapataRateBuckets?: Map<string, BucketEntry>;
};

function getStore(): Map<string, BucketEntry> {
  if (!globalForRateLimit.zapataRateBuckets) {
    globalForRateLimit.zapataRateBuckets = new Map();
  }
  return globalForRateLimit.zapataRateBuckets;
}

/**
 * Extracts best-effort client IP from standard proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

/**
 * Fixed-window server-side rate limiter (in-memory store with automatic eviction).
 */
export function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
  now?: number;
}): RateLimitResult {
  const store = getStore();
  const now = params.now ?? Date.now();

  // Opportunistic cleanup to keep memory bounded
  if (store.size > 5000) {
    for (const [k, entry] of store.entries()) {
      if (entry.resetAt <= now) store.delete(k);
    }
  }

  const current = store.get(params.key);
  if (!current || current.resetAt <= now) {
    const resetAt = now + params.windowMs;
    store.set(params.key, { count: 1, resetAt });
    return {
      allowed: true,
      limit: params.limit,
      remaining: Math.max(0, params.limit - 1),
      retryAfterSeconds: Math.ceil(params.windowMs / 1000),
    };
  }

  if (current.count >= params.limit) {
    return {
      allowed: false,
      limit: params.limit,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return {
    allowed: true,
    limit: params.limit,
    remaining: Math.max(0, params.limit - current.count),
    retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
  };
}

export function buildRateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    ...(result.allowed ? {} : { "Retry-After": String(result.retryAfterSeconds) }),
  };
}

export function resetRateLimitStoreForTests(): void {
  getStore().clear();
}
