import { json, type Handler } from '@workers-lab/engine';
import type { Env } from '../env';
import { rules } from '../rules';
import { stateOf } from '../state';

/** The rule list as it stands, for whoever Access let in. */
export const listRules: Handler<Env> = (req, env) =>
  json({
    viewer: stateOf(req).identity?.email ?? null,
    rules: rules(env).map(({ id, action, description }) => ({ id, action, description })),
  });
