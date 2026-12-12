import { nowSec } from './context';

/** An append-only log of what users did (signup, ref, start …), for /start stats and later analysis. */
export async function recordEvent(db: D1Database, userId: number, kind: string, data?: unknown): Promise<void> {
  await db
    .prepare('INSERT INTO events (user_id, kind, data, created_at) VALUES (?, ?, ?, ?)')
    .bind(userId, kind, data === undefined ? null : JSON.stringify(data), nowSec())
    .run();
}

export async function countEvents(db: D1Database, userId: number): Promise<number> {
  const row = await db.prepare('SELECT COUNT(*) AS n FROM events WHERE user_id = ?').bind(userId).first<{ n: number }>();
  return row?.n ?? 0;
}
