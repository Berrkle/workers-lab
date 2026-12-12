import { HttpError, json, readJson, type Handler } from '../edge';
import type { Env } from '../env';
import { BotApi } from '../bot/api';
import { rateLimit } from '../core/ratelimit';
import { sendMessageSafe } from '../core/send';
import { escapeHtml } from '../core/format';
import { currentBot } from '../lib/context';
import { accessEmail } from './access';
import { ensureUser, getUser } from '../lib/users';
import { verifyTelegramLogin } from './login';
import {
  createWebSession, endWebSession, identityUser, linkIdentity, normalizeLinkCode, redeemLinkCode,
} from './sessions';

const APP = '/tg/app/';
const noStore = { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' };

/** A same-origin JSON POST: another site can neither send this content type without a preflight nor fake Origin. */
function requireSameOrigin(req: Request): void {
  if (req.headers.get('origin') !== new URL(req.url).origin) throw new HttpError(403, 'Cross-origin request');
  if (!(req.headers.get('content-type') ?? '').startsWith('application/json')) throw new HttpError(415, 'JSON only');
}

/**
 * POST /tg/auth/telegram — the Login Widget's user object, as the page got it from Telegram.
 * Proof: Telegram's signature (web/login.ts). Result: a web session token, in the body, never in a cookie.
 */
export const telegramLogin: Handler<Env> = async (req, env) => {
  const user = await verifyTelegramLogin(await readJson<unknown>(req, 4096), env.TELEGRAM_BOT_TOKEN);
  const row = await ensureUser(env.DB, user);
  if (row?.banned) throw new HttpError(403, 'Account suspended');
  const s = await createWebSession(env.DB, user.id, 'telegram');
  return json({ ok: true, token: s.token, expiresAt: s.expiresAt }, { headers: noStore });
};

/**
 * GET /tg/auth/pin — behind Cloudflare Access with the One-time PIN login method (an Access application on
 * this path). Access mailed the PIN; web/access.ts checks Access's signed JWT, so what we get is a proven email.
 * Linked to an account: a session, handed to the page in the URL fragment (never sent to a server, never logged).
 * Not linked yet: the page asks for the code the bot gives with /link.
 */
export const pinLogin: Handler<Env> = async (req, env) => {
  const email = await accessEmail(req, env);
  const userId = await identityUser(env.DB, 'access', email);
  if (!userId) return redirect(`${APP}#pin=link`);
  if ((await getUser(env.DB, userId))?.banned) throw new HttpError(403, 'Account suspended');
  const s = await createWebSession(env.DB, userId, 'pin', email);
  return redirect(`${APP}#token=${s.token}&exp=${s.expiresAt}`);
};

/**
 * POST /tg/auth/pin/link {code} — also behind Access. Two proofs meet: the email (PIN) and the account (the code
 * only its owner saw, in their private chat). Five tries per email per 10 minutes; the owner gets a message.
 */
export const pinLink: Handler<Env> = async (req, env, ctx) => {
  const email = await accessEmail(req, env);
  requireSameOrigin(req);
  if (!(await rateLimit(env.DB, `pinlink:${email}`, 5, 600))) throw new HttpError(429, 'Too many tries', { 'retry-after': '600' });

  const code = normalizeLinkCode((await readJson<{ code?: unknown }>(req, 1024)).code);
  if (!code) throw new HttpError(400, 'The code is 8 digits');
  const userId = await redeemLinkCode(env.DB, code);
  if (!userId) throw new HttpError(400, 'Wrong or expired code');

  await linkIdentity(env.DB, 'access', email, userId);
  const s = await createWebSession(env.DB, userId, 'pin', email);

  const row = await getUser(env.DB, userId);
  const { locales } = currentBot();
  const locale = locales.detect(row?.language, row?.locale);
  ctx.waitUntil(sendMessageSafe(new BotApi(env.TELEGRAM_BOT_TOKEN), {
    chat_id: userId, parse_mode: 'HTML', text: locales.t(locale, 'linked_notice', { email: escapeHtml(email) }),
  }));
  return json({ ok: true, token: s.token, expiresAt: s.expiresAt }, { headers: noStore });
};

/** POST /tg/auth/logout — ends this browser's session. 204 whether or not it existed. */
export const logout: Handler<Env> = async (req, env) => {
  const h = req.headers.get('authorization');
  if (h?.startsWith('Bearer ')) await endWebSession(env.DB, h.slice(7).trim());
  return new Response(null, { status: 204, headers: noStore });
};

const redirect = (location: string) => new Response(null, { status: 303, headers: { location, ...noStore } });
