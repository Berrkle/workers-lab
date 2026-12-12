import {
  allowedByLimiter, evaluate, facts, log, problem, Router, toResponse, verifyAccess, type AccessIdentity,
} from '@workers-lab/engine';
import type { Env } from './env';
import { audienceFor, isOwner, rules, sameOriginWrite } from './rules';
import { setState } from './state';
import { health } from './controllers/health';
import { whoami } from './controllers/whoami';
import { listRules } from './controllers/admin';
import { forward } from './controllers/proxy';
import { adminPage } from './controllers/page';

const router = new Router<Env>()
  .get('/', health)
  .get('/healthz', health)
  .get('/whoami', whoami)
  .get('/admin/rules', listRules)
  .all('/admin/tg/*', forward('TELEGRAM'))
  .all('/tg/*', forward('TELEGRAM'))
  .all('/crawl/*', forward('CRAWLER'))
  .all('/agent/*', forward('AGENT'))
  // After the API routes: everything else under /admin is the admin page's files.
  .get('/admin', adminPage)
  .get('/admin/*', adminPage);

/**
 * Local dev only: `ENVIRONMENT=dev` (from .dev.vars) on localhost gets a fixed identity instead of Access.
 * Three conditions, because a tunnel (`cloudflared tunnel --url http://localhost:8787`) also ends on this machine:
 * the dev flag, a localhost URL (run `wrangler dev` with `--infer-origin-from-routes=false`, or the route's host
 * replaces it), and no `cf-ray`, the header Cloudflare's edge puts on every request it carries, tunnels included.
 */
function devIdentity(req: Request, env: Env): AccessIdentity | null {
  const host = new URL(req.url).hostname;
  const local = (host === 'localhost' || host === '127.0.0.1') && !req.headers.has('cf-ray');
  return env.ENVIRONMENT === 'dev' && local ? { sub: 'dev', email: 'dev@localhost', country: null } : null;
}

export default {
  async fetch(req, env, ctx): Promise<Response> {
    const f = facts(req);
    const requestId = crypto.randomUUID();

    if (!(await allowedByLimiter(env.LIMITER, f.ip || 'unknown'))) {
      log('warn', 'rate-limited', { requestId, ip: f.ip, path: f.path });
      return problem(429, 'Too many requests', undefined, { 'retry-after': '60' });
    }

    const verdict = evaluate(rules(env), f);
    log(verdict.action === 'block' ? 'warn' : 'info', 'wall', {
      requestId, rule: verdict.rule, action: verdict.action, logged: verdict.logged,
      ip: f.ip, country: f.country, asn: f.asn, colo: f.colo, method: f.method, path: f.path,
    });
    if (verdict.action === 'block') return problem(403, 'Blocked', undefined, { 'x-wall-rule': verdict.rule });

    let identity: AccessIdentity | null = null;
    if (verdict.action === 'access') {
      try {
        identity = devIdentity(req, env) ?? (await verifyAccess(req, { teamDomain: env.ACCESS_TEAM_DOMAIN, aud: audienceFor(verdict.rule, env) }));
      } catch (err) {
        return toResponse(err);
      }
      const dev = identity?.sub === 'dev' && env.ENVIRONMENT === 'dev';
      if (!dev && !isOwner(verdict.rule, identity?.email, env)) {
        log('warn', 'not-owner', { requestId, rule: verdict.rule, path: f.path });
        return problem(403, 'Not an owner', undefined, { 'x-wall-rule': verdict.rule });
      }
      if (!sameOriginWrite(verdict.rule, f.method, req.headers, new URL(req.url).origin)) {
        log('warn', 'cross-site-write', { requestId, rule: verdict.rule, path: f.path });
        return problem(403, 'Cross-site request', undefined, { 'x-wall-rule': verdict.rule });
      }
    }

    // Controllers read identity and the request id from here; forward() turns them into trusted headers.
    setState(req, { identity, requestId, rule: verdict.rule });
    return router.handle(req, env, ctx);
  },
} satisfies ExportedHandler<Env>;
