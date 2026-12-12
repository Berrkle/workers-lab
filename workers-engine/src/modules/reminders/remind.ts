import type { CommandHandler } from '../../core/registry';
import { escapeHtml } from '../../core/format';
import { formatLocalClock } from '../../core/time';
import { nowSec } from '../../lib/context';
import { createReminder, inWords, parseRemind } from './store';

/** /remind 10m tea — the reminder waits in D1; the minute cron queues it (see schedule.ts). */
export const remind: CommandHandler = async (c, cmd) => {
  const r = parseRemind(cmd.args);
  if (!r || !c.userId || c.chatId === null) return c.reply(escapeHtml(c.t('remind_usage')));
  const dueAt = nowSec() + r.seconds;
  await createReminder(c.env.DB, { userId: c.userId, chatId: c.chatId, text: r.text, dueAt });
  return c.reply(`${escapeHtml(c.t('remind_ok', { when: inWords(c.locale, r.seconds) }))} <i>${formatLocalClock(dueAt, c.user?.tz_offset ?? 0)}</i>`);
};
