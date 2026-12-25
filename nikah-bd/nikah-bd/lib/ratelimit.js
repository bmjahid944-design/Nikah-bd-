import { headers } from 'next/headers';
// In-memory limiter: fine for a start; per serverless instance only. For stricter limits use Upstash Redis.
const store = globalThis.__rl || (globalThis.__rl = new Map());
export function rateLimit(key, max, windowMs) {
  const now = Date.now();
  const e = store.get(key);
  if (!e || e.reset < now) { store.set(key, { n: 1, reset: now + windowMs }); return true; }
  e.n += 1;
  return e.n <= max;
}
export async function clientIp() {
  const h = await headers();
  return (h.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
}
