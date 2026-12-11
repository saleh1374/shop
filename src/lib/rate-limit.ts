type BucketEntry = { count: number; resetAt: number };

const buckets = new Map<string, Map<string, BucketEntry>>();

/**
 * محدودکننده نرخ درخواست (Rate Limiter) با پاک‌سازی خودکار حافظه
 */
export function checkRateLimit(bucket: string, key: string, limit: number, windowMs: number): boolean {
  let map = buckets.get(bucket);
  if (!map) {
    map = new Map();
    buckets.set(bucket, map);
  }

  const now = Date.now();
  if (map.size > 1000) {
    for (const [k, v] of map.entries()) {
      if (now > v.resetAt) map.delete(k);
    }
  }

  const entry = map.get(key);
  if (!entry || now > entry.resetAt) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}
