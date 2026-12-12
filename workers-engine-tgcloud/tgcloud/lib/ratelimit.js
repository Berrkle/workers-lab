/**
 * Fixed-window rate limiter on tgcloud KV (or any { get, put } store).
 * Fails closed if the store throws.
 */
export async function rateLimit(kv, key, limit = 20, windowSec = 60) {
  const win = Math.floor(Date.now() / 1000 / windowSec);
  const fullKey = `rl:${key}:${win}`;
  const current = Number((await kv.get(fullKey)) ?? 0);
  if (current >= limit) return false;
  await kv.put(fullKey, String(current + 1), { expirationTtl: windowSec * 2 });
  return true;
}
