import type { BotContext } from '../lib/context';

/**
 * A background task message. The name is the key a module used in `tasks: { name: fn }`, like a file name in
 * tgcloud's tasks/. Inputs are JSON: keep them small (ids, not whole rows).
 */
export interface TaskMessage {
  name: string;
  input: unknown;
  enqueuedAt: number;
}

export interface EnqueueOptions {
  /** seconds; Queues caps a delay at 12 hours, longer waits belong in D1 plus a cron (see the reminders module) */
  delay?: number;
}

export interface TaskContext extends BotContext {
  task: { name: string; enqueuedAt: number; attempts: number };
}

export type Task<I = any> = (input: I, c: TaskContext) => Promise<void>;

export const MAX_DELAY_SECONDS = 12 * 60 * 60;

export async function enqueue(queue: Queue<TaskMessage>, name: string, input: unknown, opts: EnqueueOptions = {}): Promise<void> {
  const delaySeconds = Math.max(0, Math.min(MAX_DELAY_SECONDS, Math.round(opts.delay ?? 0)));
  const body: TaskMessage = { name, input, enqueuedAt: Math.floor(Date.now() / 1000) };
  await queue.send(body, { delaySeconds });
}
