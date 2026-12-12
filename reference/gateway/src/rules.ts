import { list, when, type FirewallRule } from '@workers-lab/engine';
import type { Env } from './env';

/** Telegram sends webhooks only from these networks (core.telegram.org/bots/webhooks). */
export const TELEGRAM_CIDRS = ['149.154.160.0/20', '91.108.4.0/22'] as const;

/** Paths that only a person Access has identified may open. */
export const ZERO_TRUST_PATHS = ['/admin', '/crawl', '/agent'] as const;

/**
 * Browser sign-in by Cloudflare Access's One-time PIN. A separate Access application (its own AUD), whose
 * policy lets in anyone who can read their mail: proving an email is all it does. It must never open /admin,
 * so its tokens carry another audience and the admin rule refuses them.
 */
export const PIN_LOGIN_PATH = '/tg/auth/pin';

/** Which Access application's audience a rule's tokens must carry. */
export const audienceFor = (rule: string, env: Pick<Env, 'ACCESS_AUD' | 'ACCESS_PIN_AUD'>) =>
  rule === 'pin-login' ? env.ACCESS_PIN_AUD : env.ACCESS_AUD;

/**
 * Second lock on the zero-trust paths: the Access policy decides who gets a PIN, this decides who is an owner.
 * A wrong policy (the whole school on the admin app) must not open /admin, so the gateway checks the email too.
 * ADMIN_EMAILS is a secret, comma-separated, compared lowercased. Empty means nobody: closed, never open.
 */
export function isOwner(rule: string, email: string | null | undefined, env: Pick<Env, 'ADMIN_EMAILS'>): boolean {
  if (rule !== 'zero-trust') return true;
  const owners = list(env.ADMIN_EMAILS).map((e) => e.toLowerCase());
  return !!email && owners.includes(email.toLowerCase());
}

/**
 * The admin page's buttons send POSTs, and the browser adds the Access cookie to any request to this host,
 * even one a stranger's page starts (cross-site request forgery). So a write on a zero-trust path must come
 * from this origin. Browsers say where a request comes from (Sec-Fetch-Site, else Origin) and pages cannot
 * forge either; a tool like curl sends neither, and it carries its own Access token, not a cookie.
 */
export function sameOriginWrite(rule: string, method: string, headers: Headers, origin: string): boolean {
  if (rule !== 'zero-trust' || ['GET', 'HEAD', 'OPTIONS'].includes(method)) return true;
  const site = headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  const from = headers.get('origin');
  return !from || from === origin;
}

/**
 * The wall, top to bottom. First terminal match wins; the last rule is the explicit default.
 * Reading order is the lesson: who is talking (network, place, tool) before what they ask for (path), then who they are (identity).
 */
export function rules(env: Env): FirewallRule[] {
  const adminCidrs = list(env.ADMIN_CIDRS);
  const blocked = list(env.BLOCKED_COUNTRIES);
  return [
    {
      id: 'probe-paths',
      description: 'Scanners looking for leaked files and admin panels',
      action: 'block',
      when: when.path('/.env', '/.git', '/wp-admin', '/wp-login.php', '/phpmyadmin', '/server-status'),
    },
    {
      id: 'scanner-agents',
      description: 'Well-known scanning tools by user agent',
      action: 'block',
      when: when.userAgent(/\b(sqlmap|nikto|masscan|zgrab|nuclei|dirbuster|gobuster)\b/i),
    },
    {
      id: 'telegram-origin',
      description: 'The Telegram webhook only from Telegram networks',
      action: 'block',
      when: when.all(when.path('/tg/webhook'), when.not(when.ipIn(TELEGRAM_CIDRS))),
    },
    ...(blocked.length
      ? [{ id: 'geo', description: `Countries closed by policy: ${blocked.join(', ')}`, action: 'block', when: when.country(blocked) } satisfies FirewallRule]
      : []),
    ...(adminCidrs.length
      ? [{
          id: 'admin-network',
          description: 'Admin only from the listed networks (on top of identity)',
          action: 'block',
          when: when.all(when.path('/admin'), when.not(when.ipIn(adminCidrs))),
        } satisfies FirewallRule]
      : []),
    {
      id: 'likely-bot',
      description: 'Log requests that Bot Management scores as automated',
      action: 'log',
      when: when.botScoreBelow(30),
    },
    {
      id: 'zero-trust',
      description: 'Identity before access: admin, crawler and agent',
      action: 'access',
      when: when.path(...ZERO_TRUST_PATHS),
    },
    {
      id: 'pin-login',
      description: 'Browser sign-in: an email proven by an Access one-time PIN',
      action: 'access',
      when: when.path(PIN_LOGIN_PATH),
    },
    {
      id: 'mini-app',
      description: 'The Mini App\'s static files',
      action: 'allow',
      when: when.all(when.path('/tg/app'), when.method('GET', 'HEAD')),
    },
    {
      id: 'telegram-login',
      description: 'Login Widget sign-in and sign-out: the Telegram worker checks Telegram\'s signature',
      action: 'allow',
      when: when.all(when.path('/tg/auth/telegram', '/tg/auth/logout'), when.method('POST')),
    },
    {
      id: 'mini-app-api',
      description: 'Mini App calls: the Telegram worker checks the signed initData or a web session',
      action: 'allow',
      when: when.all(when.path('/tg/api'), when.method('POST')),
    },
    {
      id: 'telegram-webhook',
      description: 'Webhook: the Telegram worker checks the secret token',
      action: 'allow',
      when: when.all(when.path('/tg/webhook'), when.method('POST')),
    },
    {
      id: 'device-ingest',
      description: 'iPhone device ingest: the Telegram worker checks X-Device-Token',
      action: 'allow',
      when: when.all(when.path('/tg/ingest/device', '/tg/ingest/audio', '/tg/ingest/calls', '/tg/ingest/contacts', '/tg/ingest/actions', '/tg/ingest/screen'), when.method('GET', 'POST')),
    },
    {
      id: 'public',
      description: 'Health and the whoami lesson page',
      action: 'allow',
      when: when.any(when.path('/healthz', '/whoami'), (f) => f.path === '/'),
    },
    {
      id: 'default',
      description: 'Everything else is closed',
      action: 'block',
      when: when.always(),
    },
  ];
}
