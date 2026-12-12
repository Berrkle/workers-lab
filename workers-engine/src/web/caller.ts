import { HttpError } from '../edge';
import type { Env } from '../env';
import { verifyInitData } from '../bot/initdata';
import type { User } from '../bot/types';
import { getUser, userFromRow } from '../lib/users';
import { resolveWebSession } from './sessions';

/** How the caller proved who they are. */
export type Via = 'miniapp' | 'telegram' | 'pin';
export interface Caller { user: User; via: Via; email: string | null }

/**
 * Who is calling an endpoint, from the Authorization header only, never from the body:
 *   `tma <initData>`  inside Telegram: signed by Telegram for this launch (bot/initdata.ts)
 *   `Bearer <token>`  in a browser: a web session from the Login Widget or a Cloudflare PIN login
 * A banned user is refused either way.
 */
export async function resolveCaller(req: Request, env: Env): Promise<Caller> {
  const header = req.headers.get('authorization');
  let caller: Caller;
  if (header?.startsWith('tma ')) {
    caller = { user: await verifyInitData(header, env.TELEGRAM_BOT_TOKEN), via: 'miniapp', email: null };
    const row = await getUser(env.DB, caller.user.id);
    if (row?.banned) throw new HttpError(403, 'Account suspended');
    return caller;
  }
  if (header?.startsWith('Bearer ')) {
    const s = await resolveWebSession(env.DB, header.slice(7).trim());
    if (!s) throw new HttpError(401, 'Session expired');
    const row = await getUser(env.DB, s.user_id);
    if (!row) throw new HttpError(401, 'Session expired');
    if (row.banned) throw new HttpError(403, 'Account suspended');
    return { user: userFromRow(row), via: s.method, email: s.email };
  }
  throw new HttpError(401, 'Sign in required');
}
