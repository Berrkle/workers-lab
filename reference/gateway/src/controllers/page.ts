import type { Handler } from '@workers-lab/engine';
import type { Env } from '../env';

/**
 * The admin page: static files in workers/gateway/admin/, served at /admin/. The router reaches this only
 * after the rules, the Access token and the owner check passed, so the page itself holds and decides nothing:
 * it calls the same APIs, which the gateway checks again on every call.
 */
const PREFIX = '/admin';

/** Scripts and styles from here only, calls to this origin only, and no other site may frame the page. */
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

export const adminPage: Handler<Env> = async (req, env) => {
  const url = new URL(req.url);
  if (url.pathname === PREFIX) return Response.redirect(`${url.origin}${PREFIX}/`, 301);

  // Never "304, use your copy" and never stored: an admin page must not live on in a browser's cache.
  const fresh = new Headers(req.headers);
  for (const h of ['if-none-match', 'if-modified-since', 'if-match', 'if-range']) fresh.delete(h);
  const res = await env.ASSETS.fetch(new Request(new URL(url.pathname.slice(PREFIX.length) || '/', url.origin), { method: req.method, headers: fresh }));

  const headers = new Headers(res.headers);
  const loc = headers.get('location');
  if (loc?.startsWith('/')) headers.set('location', `${PREFIX}${loc}`);
  headers.delete('etag');
  headers.delete('last-modified');
  headers.set('cache-control', 'no-store');
  headers.set('content-security-policy', CSP);
  headers.set('x-content-type-options', 'nosniff');
  headers.set('referrer-policy', 'no-referrer');
  headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  return new Response(res.body, { status: res.status, headers });
};
