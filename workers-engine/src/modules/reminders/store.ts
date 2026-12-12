import { nowSec } from '../../lib/context';

const UNITS: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86_400 };
export const MAX_REMINDER_SECONDS = 30 * 86_400;

/** `/remind 10m tea` → { seconds: 600, text: 'tea' }. Units s, m, h, d; at most 30 days. */
export function parseRemind(args: string): { seconds: number; text: string } | null {
  const m = /^(\d{1,5})\s*([smhd])\s+([\s\S]{1,500})$/i.exec(args.trim());
  if (!m) return null;
  const seconds = Number(m[1]) * (UNITS[m[2]!.toLowerCase()] ?? 0);
  if (seconds < 10 || seconds > MAX_REMINDER_SECONDS) return null;
  return { seconds, text: m[3]!.trim() };
}

export async function createReminder(db: D1Database, r: { userId: number; chatId: number; text: string; dueAt: number }): Promise<number> {
  const row = await db
    .prepare('INSERT INTO reminders (user_id, chat_id, text, due_at, created_at) VALUES (?, ?, ?, ?, ?) RETURNING id')
    .bind(r.userId, r.chatId, r.text, r.dueAt, nowSec())
    .first<{ id: number }>();
  return row?.id ?? 0;
}

export async function pendingReminders(db: D1Database, userId: number, limit = 20) {
  const { results } = await db
    .prepare('SELECT id, text, due_at FROM reminders WHERE user_id = ? AND sent_at IS NULL ORDER BY due_at LIMIT ?')
    .bind(userId, limit)
    .all<{ id: number; text: string; due_at: number }>();
  return results;
}

/** "in 10 minutes" / "10 dakika sonra" */
export function inWords(locale: string, seconds: number): string {
  const tr = locale === 'tr';
  const [n, unit] =
    seconds >= 86_400 ? [Math.round(seconds / 86_400), tr ? 'gün' : 'day']
    : seconds >= 3600 ? [Math.round(seconds / 3600), tr ? 'saat' : 'hour']
    : seconds >= 60 ? [Math.round(seconds / 60), tr ? 'dakika' : 'minute']
    : [seconds, tr ? 'saniye' : 'second'];
  return tr ? `${n} ${unit} sonra` : `in ${n} ${unit}${n === 1 ? '' : 's'}`;
}
