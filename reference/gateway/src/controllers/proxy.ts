import { IDENTITY_HEADER, REQUEST_ID_HEADER, type Handler } from '@workers-lab/engine';
import type { Env } from '../env';
import { stateOf } from '../state';

type Upstream = 'TELEGRAM' | 'CRAWLER' | 'AGENT';

/** Headers a client must never be able to set for the workers behind the gateway. */
const STRIPPED = [IDENTITY_HEADER, REQUEST_ID_HEADER, 'cf-access-jwt-assertion', 'cookie'];

/** Hands the request to a worker behind the wall, with the identity the gateway verified. */
export const forward = (upstream: Upstream): Handler<Env> => (req, env) => {
  const s = stateOf(req);
  const headers = new Headers(req.headers);
  for (const h of STRIPPED) headers.delete(h);
  headers.set(REQUEST_ID_HEADER, s.requestId);
  if (s.identity?.email) headers.set(IDENTITY_HEADER, s.identity.email);
  return env[upstream].fetch(new Request(req, { headers }));
};
