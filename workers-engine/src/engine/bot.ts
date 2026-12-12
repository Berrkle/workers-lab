import { Locales } from '../core/i18n';
import { Registry } from '../core/registry';
import {
  blockCheckMiddleware, i18nMiddleware, loggingMiddleware, rateLimitMiddleware, trackUserMiddleware,
} from '../core/middleware';
import type { Endpoint } from '../endpoints/types';
import type { Task } from '../tasks/queue';
import type { BotModule, CommandSpec, ModuleRoute, Schedule } from './module';

/** Everything the engine dispatches to, assembled once from the modules. */
export interface Bot {
  readonly modules: readonly BotModule[];
  readonly registry: Registry;
  readonly locales: Locales;
  readonly commands: readonly CommandSpec[];
  readonly tasks: ReadonlyMap<string, Task>;
  /** cron expression → every module job on it */
  readonly schedules: ReadonlyMap<string, readonly Schedule[]>;
  readonly endpoints: ReadonlyMap<string, Endpoint>;
  readonly routes: readonly (ModuleRoute & { module: string })[];
}

export interface BotOptions {
  /** per user and update kind, per window; default 20 per 60 s */
  rateLimit?: { limit: number; windowSec: number };
  /** the language used when the user's is not available; default 'en' */
  fallbackLocale?: string;
}

const MODULE_NAME = /^[a-z][a-z0-9-]{1,39}$/;
const COMMAND_NAME = /^[a-z0-9_]{1,32}$/;
const KEY = /^[A-Za-z][A-Za-z0-9_]{0,63}$/;

function addUnique<V>(map: Map<string, V>, key: string, value: V, what: string, module: string): void {
  if (map.has(key)) throw new Error(`${what} "${key}" from module "${module}" is already defined by another module`);
  map.set(key, value);
}

/**
 * Builds the bot from its modules, in order. Throws on a bad or duplicate name, so a mistake shows up in the
 * first test or `wrangler dev` run, not in production. The core middleware always comes first.
 */
export function createBot(modules: readonly BotModule[], opts: BotOptions = {}): Bot {
  const locales = new Locales(opts.fallbackLocale ?? 'en');
  const registry = new Registry()
    .use(loggingMiddleware)
    .use(trackUserMiddleware)
    .use(blockCheckMiddleware)
    .use(i18nMiddleware(locales))
    .use(rateLimitMiddleware(opts.rateLimit ?? { limit: 20, windowSec: 60 }));

  const names = new Set<string>();
  const commands = new Map<string, CommandSpec>();
  const tasks = new Map<string, Task>();
  const schedules = new Map<string, Schedule[]>();
  const endpoints = new Map<string, Endpoint>();
  const routes: (ModuleRoute & { module: string })[] = [];

  for (const m of modules) {
    if (!MODULE_NAME.test(m.name)) throw new Error(`module name "${m.name}" must be kebab-case, 2–40 characters`);
    if (names.has(m.name)) throw new Error(`module "${m.name}" is listed twice`);
    names.add(m.name);

    for (const c of m.commands ?? []) {
      if (!COMMAND_NAME.test(c.command)) throw new Error(`command "${c.command}" in "${m.name}": use 1–32 of a–z, 0–9, _`);
      addUnique(commands, c.command, c, 'command', m.name);
    }
    for (const [k, t] of Object.entries(m.tasks ?? {})) {
      if (!KEY.test(k)) throw new Error(`task name "${k}" in "${m.name}" is not a valid identifier`);
      addUnique(tasks, k, t, 'task', m.name);
    }
    for (const [k, e] of Object.entries(m.endpoints ?? {})) {
      if (!KEY.test(k)) throw new Error(`endpoint name "${k}" in "${m.name}" is not a valid identifier`);
      addUnique(endpoints, k, e, 'endpoint', m.name);
    }
    for (const [cron, job] of Object.entries(m.schedules ?? {})) schedules.set(cron, [...(schedules.get(cron) ?? []), job]);
    for (const r of m.routes ?? []) {
      if (!r.path.startsWith('/')) throw new Error(`route "${r.path}" in "${m.name}" must start with /`);
      routes.push({ ...r, module: m.name });
    }
    for (const [locale, dict] of Object.entries(m.locales ?? {})) locales.extend(locale, dict);
    m.register?.(registry);
  }

  return { modules, registry, locales, commands: [...commands.values()], tasks, schedules, endpoints, routes };
}
