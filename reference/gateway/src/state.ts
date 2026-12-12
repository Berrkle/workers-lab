import type { AccessIdentity } from '@workers-lab/engine';

/** What the wall decided about one request, for the controllers that run after it. */
export interface GatewayState {
  identity: AccessIdentity | null;
  requestId: string;
  rule: string;
}

const states = new WeakMap<Request, GatewayState>();

export const setState = (req: Request, s: GatewayState) => void states.set(req, s);
export const stateOf = (req: Request): GatewayState => states.get(req) ?? { identity: null, requestId: crypto.randomUUID(), rule: 'none' };
