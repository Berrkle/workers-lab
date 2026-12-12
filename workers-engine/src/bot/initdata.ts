import { HttpError, hex, hmacSha256, safeEqual } from '../edge';
import type { User } from './types';

/**
 * Mini App identity. Telegram signs the launch data (initData) with a key derived from the bot token:
 *   secret = HMAC_SHA256(key = "WebAppData", data = bot_token)
 *   hash   = hex(HMAC_SHA256(key = secret, data = data_check_string))
 * data_check_string is every field except `hash`, as `key=value`, sorted by key, joined with "\n".
 * The client sends it as `Authorization: tma <initData>`.
 */
export async function verifyInitData(header: string | null, botToken: string, maxAgeSeconds = 86_400): Promise<User> {
  if (!header?.startsWith('tma ')) throw new HttpError(401, 'Mini App init data required');
  const params = new URLSearchParams(header.slice(4));
  const hash = params.get('hash') ?? '';
  params.delete('hash');

  const dataCheck = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secret = await hmacSha256('WebAppData', botToken);
  const expected = hex(await hmacSha256(secret, dataCheck));
  if (!safeEqual(expected, hash)) throw new HttpError(401, 'Init data signature does not match');

  const authDate = Number(params.get('auth_date') ?? '0');
  if (!authDate || Date.now() / 1000 - authDate > maxAgeSeconds) throw new HttpError(401, 'Init data expired');

  const user = params.get('user');
  if (!user) throw new HttpError(401, 'No user in init data');
  return JSON.parse(user) as User;
}
