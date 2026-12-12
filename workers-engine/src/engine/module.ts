import type { Handler } from '../edge';
import type { Dictionary } from '../core/i18n';
import type { Registry } from '../core/registry';
import type { Endpoint } from '../endpoints/types';
import type { Env } from '../env';
import type { BotContext } from '../lib/context';
import type { Task } from '../tasks/queue';

/** A command for the menus (setMyCommands) and /help, with its description in each locale. */
export interface CommandSpec {
  /** 1–32 characters: a–z, 0–9, _ (Telegram's rule) */
  command: string;
  description: Record<string, string>;
  /** admin-only commands are left out of the public menu and /help */
  admin?: boolean;
}

/** A cron job. The key in `schedules` must also be listed in the bot's wrangler.jsonc `triggers.crons`, written the same way. */
export type Schedule = (c: BotContext) => Promise<void>;

/** An HTTP route of a module, mounted at `/m/<module name><path>`. Authenticate it yourself (see knowledge/06). */
export interface ModuleRoute {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  handler: Handler<Env>;
}

/**
 * One idea, as a module. Everything is optional except the name: a module adds commands and buttons in
 * `register`, texts in `locales`, background work in `tasks`, cron jobs in `schedules`, Mini App calls in
 * `endpoints`, and HTTP routes in `routes`. It cannot replace the webhook, its secret check or the core
 * middleware (logging → track user → ban check → language → rate limit), which always run first.
 */
export interface BotModule {
  /** kebab-case, unique in the bot: `rce-watch` */
  name: string;
  commands?: CommandSpec[];
  register?(r: Registry): void;
  /** `{ tr: { key: 'metin' }, en: { key: 'text' } }` — merged into the bot's dictionaries */
  locales?: Record<string, Dictionary>;
  tasks?: Record<string, Task>;
  schedules?: Record<string, Schedule>;
  endpoints?: Record<string, Endpoint>;
  routes?: ModuleRoute[];
  /** For /privacy: one sentence per locale saying what this module stores and for how long. */
  privacy?: Record<string, string>;
  /** For /forget: delete everything this module stores about the user. Must not throw for a user with no data. */
  forget?(db: D1Database, userId: number): Promise<void>;
  /** Nightly (03:00 UTC): delete what has expired. Return counts for the log. */
  cleanup?(c: BotContext): Promise<Record<string, number> | void>;
}

/** Identity function that gives a module its types: `export default defineModule({ name: 'my-idea', ... })`. */
export const defineModule = <M extends BotModule>(m: M): M => m;
