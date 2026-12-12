import type { Bot } from '../../engine/bot';

/**
 * Deletes everything the engine and every module store about one user. Modules first (their `forget`),
 * then the engine's tables, the user row last. A module that fails is logged and the rest still run.
 */
export async function forgetUser(bot: Bot, db: D1Database, userId: number): Promise<void> {
  for (const m of bot.modules) {
    if (!m.forget) continue;
    try {
      await m.forget(db, userId);
    } catch (e) {
      console.error(JSON.stringify({ level: 'error', msg: 'module forget failed', module: m.name, error: String(e) }));
    }
  }
  await db.batch([
    db.prepare('DELETE FROM profiles WHERE user_id = ?').bind(userId),
    db.prepare('DELETE FROM events WHERE user_id = ?').bind(userId),
    db.prepare("DELETE FROM sessions WHERE key LIKE 'session:%:' || ?").bind(String(userId)),
    db.prepare('DELETE FROM web_sessions WHERE user_id = ?').bind(userId),
    db.prepare('DELETE FROM web_identities WHERE user_id = ?').bind(userId),
    db.prepare('DELETE FROM link_codes WHERE user_id = ?').bind(userId),
    db.prepare('DELETE FROM users WHERE id = ?').bind(userId),
  ]);
}
