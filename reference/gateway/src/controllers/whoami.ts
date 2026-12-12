import { evaluate, facts, json, type Handler } from '@workers-lab/engine';
import type { Env } from '../env';
import { rules } from '../rules';

/**
 * The lesson page: what the edge already knows about you before any login,
 * and what each rule of the wall would say about this request.
 */
export const whoami: Handler<Env> = (req, env) => {
  const f = facts(req);
  const trace = rules(env).map((r) => ({ rule: r.id, action: r.action, matches: r.when(f), description: r.description }));
  return json({
    you: { ip: f.ip, country: f.country, asn: f.asn, edge: f.colo, tls: f.tlsVersion, http: f.httpProtocol, userAgent: f.userAgent },
    verdict: evaluate(rules(env), f),
    trace,
  }, { headers: { 'cache-control': 'no-store' } });
};
