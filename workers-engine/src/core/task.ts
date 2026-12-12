import { createLogger, type Logger } from './logger';

/**
 * Wraps a background task with start/done/failed logs. It does not retry: tasks run at most once
 * (tasks/index.ts acks every message), and a task that must go on enqueues itself.
 */
export function defineTask<I, C extends { task: { name: string } }>(
  name: string,
  fn: (input: I, c: C, tools: { logger: Logger }) => Promise<void>,
): (input: I, c: C) => Promise<void> {
  return async (input, c) => {
    const logger = createLogger(`task:${c.task.name ?? name}`);
    const t0 = Date.now();
    logger.info('started');
    try {
      await fn(input, c, { logger });
      logger.info('done', { ms: Date.now() - t0 });
    } catch (e) {
      logger.error('failed', { error: e instanceof Error ? e.message : String(e) });
      throw e;
    }
  };
}
