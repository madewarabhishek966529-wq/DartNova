/**
 * In-Memory Sliding Window Rate Limiter
 * Protects auth endpoints from brute force and code endpoints from abuse.
 * shortcut: in-memory Map per process; swap to Redis/Upstash if deploying across multi-instance clusters.
 */

export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 10, maxKeys = 5000 } = {}) {
  const buckets = new Map();

  const prune = (now) => {
    if (buckets.size <= maxKeys) return;
    for (const [key, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter(ts => now - ts < windowMs);
      if (fresh.length === 0) buckets.delete(key);
      else buckets.set(key, fresh);
    }
  };

  return {
    check(key, now = Date.now()) {
      prune(now);
      const safeKey = String(key || 'anonymous');
      const existing = buckets.get(safeKey) || [];
      const recent = existing.filter(ts => now - ts < windowMs);

      if (recent.length >= max) {
        const oldest = recent[0];
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
        buckets.set(safeKey, recent);
        return { allowed: false, remaining: 0, retryAfterSec };
      }

      recent.push(now);
      buckets.set(safeKey, recent);
      return { allowed: true, remaining: max - recent.length, retryAfterSec: 0 };
    },
    reset() {
      buckets.clear();
    }
  };
}
