import { problem, type Handler } from '../edge';
import type { Env } from '../env';
import { botIdOf } from './login';

/**
 * The Mini App's front-end: the static files in workers-engine/app/, served by Workers Static Assets
 * (tgcloud's `"static"` block). It is reached at PUBLIC_URL/tg/app/ — the URL to give BotFather — and the
 * same page works in a browser, where it offers the two web logins.
 */
const PREFIX = '/tg/app';

/**
 * Scripts only from here and telegram.org (telegram-web-app.js, telegram-widget.js); calls only to this origin.
 * frame-ancestors lets Telegram Web put the app in its iframe, and nobody else.
 */
const CSP = [
  "default-src 'none'",
  "script-src 'self' https://telegram.org",
  "style-src 'self'",
  "img-src 'self' data: https://t.me https://*.telegram.org",
  "connect-src 'self'",
  'frame-src https://oauth.telegram.org',
  "frame-ancestors 'self' https://web.telegram.org",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

export const serveApp: Handler<Env> = async (req, env) => {
  if (!env.ASSETS) return problem(404, 'This bot has no Mini App');
  const url = new URL(req.url);
  if (url.pathname === PREFIX) return Response.redirect(`${url.origin}${PREFIX}/`, 301);

  const inner = new URL(url.pathname.slice(PREFIX.length) || '/', url.origin);
  // Always the whole file, never "304, use your copy": Telegram Desktop's webview kept a broken copy of
  // app.css/app.js and revalidated it forever (unstyled page stuck on "Loading"). The files are a few KB.
  const fresh = new Headers(req.headers);
  for (const h of ['if-none-match', 'if-modified-since', 'if-match', 'if-range']) fresh.delete(h);
  const res = await env.ASSETS.fetch(new Request(inner, { method: req.method, headers: fresh }));
  const headers = new Headers(res.headers);
  headers.delete('etag');
  headers.delete('last-modified');
  headers.set('cache-control', 'no-store');
  const loc = headers.get('location');
  if (loc?.startsWith('/')) headers.set('location', `${PREFIX}${loc}`);
  headers.set('content-security-policy', CSP);
  headers.set('x-content-type-options', 'nosniff');
  headers.set('referrer-policy', 'no-referrer');
  headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');

  if (!(headers.get('content-type') ?? '').startsWith('text/html')) return new Response(res.body, { status: res.status, headers });
  // What the page needs to offer the Login Widget: the bot's username and numeric id. Both are public.
  return new HTMLRewriter()
    .on('meta[name="tg-bot"]', { element: (e) => { e.setAttribute('content', env.BOT_USERNAME); } })
    .on('meta[name="tg-bot-id"]', { element: (e) => { e.setAttribute('content', botIdOf(env.TELEGRAM_BOT_TOKEN)); } })
    .transform(new Response(res.body, { status: res.status, headers }));
};
