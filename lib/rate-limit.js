// Fixed-window in-memory rate limiter.
// NOTE: state is per server instance. For multi-instance production deployments,
// back this with Redis/Upstash by replacing the Map with a shared store.
const buckets = globalThis._rateBuckets || (globalThis._rateBuckets = new Map());

export function rateLimit(key, { limit = 10, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }
  entry.count += 1;
  if (entry.count > limit) {
    return { ok: false, remaining: 0, retryAfter: Math.ceil((entry.reset - now) / 1000) };
  }
  return { ok: true, remaining: limit - entry.count, retryAfter: 0 };
}

export function clientIp(request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0].trim() : request.headers.get("x-real-ip")) || "unknown";
}

// Periodic cleanup so the Map cannot grow unbounded.
if (!globalThis._rateCleanup) {
  globalThis._rateCleanup = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  }, 5 * 60_000);
  globalThis._rateCleanup.unref?.();
}
