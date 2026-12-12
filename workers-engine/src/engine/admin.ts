import { problem, safeEqual, type Handler } from '../edge';
import { rateLimit } from '../core/ratelimit';
import type { Env } from '../env';

/**
 * Admin routes (/admin/tg/*): `Authorization: Bearer <ADMIN_TOKEN>`, compared in constant time.
 * A worker on workers.dev is public, so no header other than this secret is trusted. No ADMIN_TOKEN set
 * means the routes are closed to everyone (fail closed). Ten tries per minute per IP, so the token cannot be guessed.
 */
export function requireAdmin(h: Handler<Env>): Handler<Env> {
  return async (req, env, ctx, params) => {
    if (!env.ADMIN_TOKEN) return problem(401, 'Admin routes are closed', 'Set the ADMIN_TOKEN secret to open them.');
    const ip = req.headers.get('cf-connecting-ip') ?? 'unknown';
    if (!(await rateLimit(env.DB, `admin:${ip}`, 10, 60))) return problem(429, 'Too many tries', undefined, { 'retry-after': '60' });
    const header = req.headers.get('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token || !safeEqual(token, env.ADMIN_TOKEN)) return problem(401, 'Bad admin token');
    return h(req, env, ctx, params);
  };
}
