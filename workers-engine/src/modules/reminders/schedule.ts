import { log } from '../../edge';
import { nowSec, type BotContext } from '../../lib/context';

/**
 * Every minute. Reminders can be days away, longer than a queue delay (12 h). They wait in D1; this claims the
 * ones due in the next minute (queued_at) and queues sendReminder with the remaining seconds as delay.
 */
export async function queueDueReminders(c: BotContext): Promise<void> {
  const now = nowSec();
  const { results } = await c.env.DB
    .prepare(`UPDATE reminders SET queued_at = ?
              WHERE id IN (SELECT id FROM reminders WHERE sent_at IS NULL AND queued_at IS NULL AND due_at <= ? LIMIT 100)
              RETURNING id, due_at`)
    .bind(now, now + 60)
    .all<{ id: number; due_at: number }>();
  await Promise.all(results.map((r) => c.enqueue('sendReminder', { reminderId: r.id }, { delay: r.due_at - now })));
  if (results.length) log('info', 'reminders queued', { count: results.length });
}
