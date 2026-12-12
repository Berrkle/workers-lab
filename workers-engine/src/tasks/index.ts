import { errorText, log } from '../edge';
import type { Env } from '../env';
import { contextFor } from '../lib/context';
import type { TaskMessage } from './queue';

/**
 * Queue consumer. A task runs at most once: every message is acked, even when the task throws,
 * because a blind retry could send the same Telegram message twice. A task that must continue
 * (flood control, long broadcast) enqueues itself again with its progress in the input.
 */
export async function runBatch(batch: MessageBatch<TaskMessage>, env: Env, ctx: ExecutionContext): Promise<void> {
  for (const m of batch.messages) {
    const { name, input, enqueuedAt } = m.body;
    try {
      const core = contextFor(env, ctx);
      const task = core.bot.tasks.get(name);
      if (!task) log('warn', 'unknown task', { name });
      else await task(input, { ...core, task: { name, enqueuedAt, attempts: m.attempts } });
    } catch (err) {
      log('error', 'task failed', { name, error: errorText(err) });
    } finally {
      m.ack();
    }
  }
}
