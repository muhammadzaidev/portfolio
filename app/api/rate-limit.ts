/**
 * Limits how often one visitor can use an endpoint. Kept in memory, so it
 * resets on restart and counts separately on each server.
 */
export function createRateLimit(max: number, windowMs: number) {
  const visits = new Map<string, number[]>();

  return function isLimited(visitor: string, now = Date.now()) {
    const recent = (visits.get(visitor) ?? []).filter((time) => now - time < windowMs);
    if (recent.length >= max) return true;

    // Forget old visitors now and then so the map cannot grow forever.
    if (visits.size > 5000) {
      for (const [key, times] of visits) {
        if (now - times[times.length - 1] >= windowMs) visits.delete(key);
      }
    }
    visits.set(visitor, [...recent, now]);
    return false;
  };
}

export const visitorOf = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

/** True when a browser sends the request from a different website. */
export function isForeign(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && URL.parse(origin)?.host !== request.headers.get("host");
}
