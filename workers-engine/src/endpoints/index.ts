import { HttpError, json, problem, type Handler } from '../edge';
import type { Env } from '../env';
import { resolveCaller } from '../web/caller';
import { contextFor } from '../lib/context';

export type { Endpoint, EndpointContext } from './types';

/** The Mini App's server side: POST /tg/api/<name>, like tgcloud's endpoints/<name>.js, from Telegram or a signed-in browser. */
export const handleEndpoint: Handler<Env> = async (req, env, ctx, params) => {
  const core = contextFor(env, ctx);
  const endpoint = core.bot.endpoints.get(params.name ?? '');
  if (!endpoint) return problem(404, 'No such endpoint');

  const caller = await resolveCaller(req, env);
  const text = await req.text();
  if (text.length > 16_384) throw new HttpError(413, 'Body too large');
  let input: Record<string, unknown> = {};
  try {
    if (text) input = JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new HttpError(400, 'Body is not valid JSON');
  }
  if (typeof input !== 'object' || input === null || Array.isArray(input)) throw new HttpError(400, 'Body must be a JSON object');
  return json({ ok: true, result: await endpoint(input, { ...core, ...caller }) });
};
