import { errorText, log } from '../edge';
import type { Env } from '../env';
import { contextFor } from '../lib/context';

/** The engine's own job: nightly cleanup (counters, locks, sessions, web sessions, each module's `cleanup`). */
export const ENGINE_CRONS = ['0 3 * * *'] as const;

/**
 * Runs every job registered on this cron, the engine's and the modules'. Each cron must also be listed in
 * the bot's wrangler.jsonc `triggers.crons`, written the same way; one job failing does not stop the others.
 */
export async function runSchedule(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
  const c = contextFor(env, ctx);
  const jobs = [...(controller.cron === '0 3 * * *' ? [() => c.enqueue('cleanup', {})] : []), ...(c.bot.schedules.get(controller.cron) ?? []).map((j) => () => j(c))];
  if (!jobs.length) return log('warn', 'no schedule for cron', { cron: controller.cron });
  const results = await Promise.allSettled(jobs.map((j) => j()));
  for (const r of results) if (r.status === 'rejected') log('error', 'schedule failed', { cron: controller.cron, error: errorText(r.reason) });
}
