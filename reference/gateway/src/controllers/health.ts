import { json, type Handler } from '@workers-lab/engine';
import type { Env } from '../env';

export const health: Handler<Env> = (_req, env) =>
  json({ ok: true, service: 'workers-lab-gateway', environment: env.ENVIRONMENT });
