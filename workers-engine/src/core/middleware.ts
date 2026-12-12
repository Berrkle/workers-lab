import { list } from '../edge';
import { upsertUser } from '../lib/users';
import type { Locales } from './i18n';
import { rateLimit } from './ratelimit';
import type { Middleware } from './registry';

/** Logs how long each update took. */
export const loggingMiddleware: Middleware = async (c, next) => {
  const t0 = Date.now();
  try {
    await next();
  } finally {
    c.logger.debug('handled', { kind: c.kind, ms: Date.now() - t0 });
  }
};

/** Upserts the sender into `users` on every update that has one, and keeps the row on the context. */
export const trackUserMiddleware: Middleware = async (c, next) => {
  if (c.from && !c.from.is_bot) {
    try {
      c.user = await upsertUser(c.env.DB, c.from);
    } catch (e) {
      c.logger.warn('trackUser failed', { error: String(e) });
    }
  }
  await next();
};

/** Ignores users an admin has banned (`users.banned`). Runs after trackUserMiddleware. */
export const blockCheckMiddleware: Middleware = async (c, next) => {
  if (c.user?.banned) {
    c.responded = true;
    return;
  }
  await next();
};

/** Sets `locale` and `t()`: the locale chosen in /settings, else Telegram's language. */
export function i18nMiddleware(locales: Locales): Middleware {
  return async (c, next) => {
    c.locale = locales.detect(c.from?.language_code, c.user?.locale);
    c.t = (key, params) => locales.t(c.locale, key, params);
    await next();
  };
}

/** Per user and update kind. Over the limit: one `slow_down` reply per window, then silence. */
export function rateLimitMiddleware({ limit = 20, windowSec = 60 } = {}): Middleware {
  return async (c, next) => {
    if (!c.userId) return next();
    const key = `${c.kind}:${c.userId}`;
    if (!(await rateLimit(c.env.DB, key, limit, windowSec))) {
      if (await rateLimit(c.env.DB, `warned:${key}`, 1, windowSec)) await c.reply(c.t('slow_down'));
      c.responded = true;
      return;
    }
    await next();
  };
}

/** Only these user ids get through (empty list: nobody); others are ignored without a reply. */
export function whitelistMiddleware(userIds: readonly (number | string)[]): Middleware {
  const allowed = new Set(userIds.map(String));
  return async (c, next) => {
    if (c.userId && !allowed.has(String(c.userId))) {
      c.logger.warn('not whitelisted');
      c.responded = true;
      return;
    }
    await next();
  };
}

/** whitelistMiddleware over a comma-separated env var. */
export const whitelistFromEnv = (value: string | undefined) => whitelistMiddleware(list(value));
