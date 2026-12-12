import type { AppContext } from '../../core/context';
import type { CommandHandler } from '../../core/registry';
import { escapeHtml } from '../../core/format';
import { paginate, paginationKeyboard } from '../../core/paginate';
import { formatLocalClock } from '../../core/time';

const PAGE_SIZE = 5;

/** One page of pending reminders. From a button it edits the message, from /reminders it replies. */
export async function showReminders(c: AppContext, page: number): Promise<unknown> {
  if (!c.userId) return null;
  const p = await paginate<{ id: number; text: string; due_at: number }>(
    c.env.DB,
    'SELECT id, text, due_at FROM reminders WHERE user_id = ? AND sent_at IS NULL ORDER BY due_at',
    [c.userId],
    { page, size: PAGE_SIZE },
  );
  if (!p.rows.length && p.page === 0) return c.edit(c.t('reminders_none'));
  const tz = c.user?.tz_offset ?? 0;
  const lines = p.rows.map((r) => `• <i>${formatLocalClock(r.due_at, tz)}</i> — ${escapeHtml(r.text)}`);
  return c.edit(`${c.t('reminders_title', { page: p.page + 1 })}\n\n${lines.join('\n')}`, {
    rows: paginationKeyboard('rem:', p, { prev: c.t('prev'), next: c.t('next') }),
  });
}

export const reminders: CommandHandler = (c) => showReminders(c, 0);
