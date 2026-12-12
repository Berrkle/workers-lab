import type { Env } from '../env';
import { BotApi } from '../bot/api';
import type { Update } from '../bot/types';
import type { Bot } from '../engine/bot';
import { enqueue, type EnqueueOptions } from '../tasks/queue';
import { D1SessionStore, type SessionStore } from '../core/session';

/** What every handler, endpoint, task and schedule gets: the bot, the bindings, the Bot API, the task queue and the session store. */
export interface BotContext {
  bot: Bot;
  env: Env;
  api: BotApi;
  update?: Update;
  sessions: SessionStore;
  enqueue(name: string, input: unknown, opts?: EnqueueOptions): Promise<void>;
  waitUntil(p: Promise<unknown>): void;
}

/**
 * The bot this worker runs. A worker script hosts exactly one bot: `createWorker` sets it once, at startup,
 * before any request. Tests set their own with `useBot(createBot([...]))`.
 */
let current: Bot | null = null;
export function useBot(bot: Bot): void { current = bot; }
export function currentBot(): Bot {
  if (!current) throw new Error('No bot: call createWorker([...]) (or useBot in a test) first');
  return current;
}

export function contextFor(env: Env, ctx: { waitUntil(p: Promise<unknown>): void }, update?: Update): BotContext {
  return {
    bot: currentBot(),
    env,
    api: new BotApi(env.TELEGRAM_BOT_TOKEN),
    update,
    sessions: new D1SessionStore(env.DB),
    enqueue: (name, input, opts) => enqueue(env.TASKS, name, input, opts),
    waitUntil: (p) => ctx.waitUntil(p),
  };
}

/** Unix seconds, like every time in the Bot API. */
export const nowSec = () => Math.floor(Date.now() / 1000);
