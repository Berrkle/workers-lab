import { errorText } from '../edge';
import { defineTask } from '../core/task';
import { TelegramError } from '../bot/api';
import { markBlocked } from '../lib/users';
import type { TaskContext } from './queue';

interface BroadcastInput { text: string; cursor?: number; sent?: number }

const BATCH = 25; // under Telegram's ~30 messages per second

/** One batch per run; the task re-enqueues itself with a cursor until every user has the message. */
export const broadcast = defineTask<BroadcastInput, TaskContext>('broadcast', async ({ text, cursor = 0, sent = 0 }, c, { logger }) => {
  const { results } = await c.env.DB
    .prepare('SELECT id, chat_id FROM users WHERE blocked = 0 AND id > ? ORDER BY id LIMIT ?')
    .bind(cursor, BATCH)
    .all<{ id: number; chat_id: number }>();

  let last = cursor;
  for (const u of results) {
    try {
      await c.api.sendMessage({ chat_id: u.chat_id, text });
      sent++;
    } catch (err) {
      if (err instanceof TelegramError && err.retryAfter) {
        await c.enqueue('broadcast', { text, cursor: last, sent }, { delay: err.retryAfter });
        return;
      }
      if (err instanceof TelegramError && err.forbidden) await markBlocked(c.env.DB, u.id);
      else logger.warn('broadcast skip', { user: u.id, error: errorText(err) });
    }
    last = u.id;
  }

  if (results.length === BATCH) await c.enqueue('broadcast', { text, cursor: last, sent }, { delay: 1 });
  else logger.info('broadcast done', { sent });
});
