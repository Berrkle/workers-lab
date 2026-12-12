import type { User } from '../bot/types';
import type { BotContext } from '../lib/context';
import type { Via } from '../web/caller';

export interface EndpointContext extends BotContext {
  /** The Telegram user, proven by the signed init data or a web session, never by anything the client says. */
  user: User;
  /** How they proved it: inside Telegram (miniapp), Login Widget (telegram) or Cloudflare PIN (pin). */
  via: Via;
  email: string | null;
}

/** A Mini App / browser endpoint: POST /tg/api/<name> with a JSON body; what it returns goes back as JSON. */
export type Endpoint = (input: Record<string, unknown>, c: EndpointContext) => Promise<unknown>;
