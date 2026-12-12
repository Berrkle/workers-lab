import type { RateLimiter } from '@workers-lab/engine';

export interface Env {
  ENVIRONMENT: string;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUD: string;
  /** AUD of the second Access application: One-time PIN sign-in on /tg/auth/pin */
  ACCESS_PIN_AUD: string;
  /** Secret: owners' emails, comma-separated. Only they pass the zero-trust rule, whatever the Access policy says. */
  ADMIN_EMAILS?: string;
  ADMIN_CIDRS: string;
  BLOCKED_COUNTRIES: string;
  LIMITER?: RateLimiter;
  TELEGRAM: Fetcher;
  CRAWLER: Fetcher;
  AGENT: Fetcher;
  /** The admin page's static files (admin/), served only through adminPage after every check. */
  ASSETS: Fetcher;
}
