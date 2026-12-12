import { HttpError, verifyAccess } from '../edge';
import type { Env } from '../env';

/**
 * The e-mail Cloudflare Access proved (one-time PIN), from its signed JWT in `Cf-Access-Jwt-Assertion`:
 * signature, issuer, audience and time are checked here, so a request that reached the worker without
 * passing Access gets no identity. Not configured (no ACCESS_TEAM_DOMAIN / ACCESS_AUD) = PIN sign-in is off.
 */
export async function accessEmail(req: Request, env: Env): Promise<string> {
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) throw new HttpError(404, 'PIN sign-in is not set up');
  const id = await verifyAccess(req, { teamDomain: env.ACCESS_TEAM_DOMAIN, aud: env.ACCESS_AUD });
  if (!id.email) throw new HttpError(401, 'Identity required');
  return id.email.toLowerCase();
}
