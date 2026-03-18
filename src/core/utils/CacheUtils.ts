/**
 * CacheUtils — TTL-based cache validity helpers.
 *
 * Repositories store a timestamp alongside cached data.
 * isCacheValid() checks if the data is still fresh.
 */
export function isCacheValid(timestampMs: number | null, ttlSeconds: number): boolean {
  if (timestampMs === null) return false;
  const ageMs = Date.now() - timestampMs;
  return ageMs < ttlSeconds * 1000;
}

export function nowTimestamp(): number {
  return Date.now();
}
