/**
 * Minimal in-process fixed-window rate limiter.
 *
 * This protects public write endpoints from casual abuse when no external
 * limiter is configured. It is intentionally dependency-free; on multi-instance
 * serverless deployments it is best-effort and should be paired with an edge
 * limiter when one is available. It never stores request bodies or personal
 * data, only a hashed/opaque key supplied by the caller.
 */

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

export function checkRateLimit(
  key: string,
  limit = 8,
  windowMs = 10 * 60 * 1000,
  now = Date.now()
): RateLimitResult {
  if (!key) return { allowed: false, remaining: 0, retryAfterSeconds: Math.ceil(windowMs / 1000) }

  const existing = buckets.get(key)
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 }
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    }
  }

  existing.count += 1
  return { allowed: true, remaining: limit - existing.count, retryAfterSeconds: 0 }
}

/** Test helper and operational reset; not exposed through an HTTP route. */
export function resetRateLimit(): void {
  buckets.clear()
}

/** Remove control characters and collapse surrounding whitespace. */
export function sanitizeUserText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}
