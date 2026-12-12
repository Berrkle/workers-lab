import { HttpError, hex, hmacSha256, safeEqual } from '../edge';
import type { User } from '../bot/types';

/**
 * Telegram Login Widget (a website outside Telegram). Telegram signs what it tells the site about the user,
 * with a different key from the Mini App's initData:
 *   secret = SHA256(bot_token)                      (initData: HMAC_SHA256("WebAppData", bot_token))
 *   hash   = hex(HMAC_SHA256(key = secret, data = data_check_string))
 * data_check_string is every received field except `hash`, as `key=value`, sorted by key, joined with "\n".
 * Every field takes part, so a field the client adds breaks the hash instead of slipping through.
 */
export async function verifyTelegramLogin(input: unknown, botToken: string, maxAgeSeconds = 86_400): Promise<User> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError(400, 'Login data required');
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (v === undefined || v === null) continue;
    if (!/^[a-z_]{1,32}$/.test(k) || (typeof v !== 'string' && typeof v !== 'number')) throw new HttpError(400, 'Unexpected login field');
    fields[k] = String(v);
  }
  const hash = fields.hash ?? '';
  delete fields.hash;

  const dataCheck = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('\n');
  const secret = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(botToken));
  const expected = hex(await hmacSha256(secret, dataCheck));
  if (!safeEqual(expected, hash)) throw new HttpError(401, 'Login signature does not match');

  const authDate = Number(fields.auth_date ?? '0');
  if (!authDate || Date.now() / 1000 - authDate > maxAgeSeconds) throw new HttpError(401, 'Login data expired');

  const id = Number(fields.id);
  if (!Number.isSafeInteger(id) || id <= 0 || !fields.first_name) throw new HttpError(401, 'No user in login data');
  return { id, is_bot: false, first_name: fields.first_name, last_name: fields.last_name, username: fields.username };
}

/** The bot's numeric id: the part of the token before ':'. Public (it is the bot's user id); the rest is the secret. */
export function botIdOf(botToken: string): string {
  const id = botToken.split(':')[0] ?? '';
  return /^\d{1,20}$/.test(id) ? id : '';
}
