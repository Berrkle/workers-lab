import { TelegramError } from '../../bot/api';
import { nowSec } from '../../lib/context';
import { markBlocked } from '../../lib/users';
import { defineTask } from '../../core/task';
import type { TaskContext } from '../../tasks/queue';

/** Claims the reminder (sent_at), then sends it. Two runs for the same id cannot both send. */
export const sendReminder = defineTask<{ reminderId: number }, TaskContext>('sendReminder', async ({ reminderId }, c) => {
  const row = await c.env.DB
    .prepare('UPDATE reminders SET sent_at = ? WHERE id = ? AND sent_at IS NULL RETURNING user_id, chat_id, text')
    .bind(nowSec(), reminderId)
    .first<{ user_id: number; chat_id: number; text: string }>();
  if (!row) return; // already sent, or deleted

  try {
    await c.api.sendMessage({ chat_id: row.chat_id, text: `⏰ ${row.text}` });
  } catch (err) {
    if (err instanceof TelegramError && err.retryAfter) {
      await c.env.DB.prepare('UPDATE reminders SET sent_at = NULL WHERE id = ?').bind(reminderId).run();
      await c.enqueue('sendReminder', { reminderId }, { delay: err.retryAfter });
      return;
    }
    if (err instanceof TelegramError && err.forbidden) return markBlocked(c.env.DB, row.user_id);
    throw err;
  }
});
