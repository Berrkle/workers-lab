import type { Env } from '../../env';

const base = (env: Env) => env.PUBLIC_URL.replace(/\/$/, '');

/** Telegram accepts only https for web_app and url buttons, so a local http PUBLIC_URL gives no button. */
const httpsOnly = (url: string) => (url.startsWith('https://') ? url : null);

/** The Mini App: give this URL to BotFather (Main App) and the menu button. */
export const appUrl = (env: Env) => httpsOnly(`${base(env)}/tg/app/`);

/** Cloudflare Access with the One-time PIN login method stands in front of this path. */
export const pinUrl = (env: Env) => httpsOnly(`${base(env)}/tg/auth/pin`);
