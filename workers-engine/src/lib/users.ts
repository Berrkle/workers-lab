import type { User } from '../bot/types';
import { nowSec } from './context';

export interface UserRow {
  id: number;
  chat_id: number;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  language: string | null;
  locale: string | null;
  tz_offset: number;
  blocked: number;
  banned: number;
  created_at: number;
  seen_at: number;
}

/**
 * Insert or refresh a user and return the row. chat_id is the user id: that is the user's private chat,
 * so a broadcast never lands in a group the user happened to write in. Writing to us clears `blocked`.
 */
export async function upsertUser(db: D1Database, u: User): Promise<UserRow | null> {
  const now = nowSec();
  return db
    .prepare(`INSERT INTO users (id, chat_id, username, first_name, last_name, language, created_at, seen_at)
              VALUES (?1, ?1, ?2, ?3, ?4, ?5, ?6, ?6)
              ON CONFLICT (id) DO UPDATE SET username = ?2, first_name = ?3, last_name = ?4, language = ?5, seen_at = ?6, blocked = 0
              RETURNING *`)
    .bind(u.id, u.username ?? null, u.first_name, u.last_name ?? null, u.language_code ?? null, now)
    .first<UserRow>();
}

/**
 * A user who signed in on the web (Login Widget): record or refresh them without touching `blocked`.
 * Signing in on a website is not writing to the bot, so it must not undo "this user blocked us".
 */
export async function ensureUser(db: D1Database, u: User): Promise<UserRow | null> {
  const now = nowSec();
  return db
    .prepare(`INSERT INTO users (id, chat_id, username, first_name, last_name, created_at, seen_at)
              VALUES (?1, ?1, ?2, ?3, ?4, ?5, ?5)
              ON CONFLICT (id) DO UPDATE SET username = ?2, first_name = ?3, last_name = ?4, seen_at = ?5
              RETURNING *`)
    .bind(u.id, u.username ?? null, u.first_name, u.last_name ?? null, now)
    .first<UserRow>();
}

/** The Bot API's User shape, from our row: what a web session hands an endpoint. */
export const userFromRow = (r: UserRow): User => ({
  id: r.id, is_bot: false, first_name: r.first_name ?? '', last_name: r.last_name ?? undefined,
  username: r.username ?? undefined, language_code: r.locale ?? r.language ?? undefined,
});

export const getUser = (db: D1Database, id: number) =>
  db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<UserRow>();

/** The user blocked the bot (Telegram said 403, or my_chat_member says kicked). */
export async function markBlocked(db: D1Database, id: number, blocked = true): Promise<void> {
  await db.prepare('UPDATE users SET blocked = ? WHERE id = ?').bind(blocked ? 1 : 0, id).run();
}

export async function setLocale(db: D1Database, id: number, locale: string | null): Promise<void> {
  await db.prepare('UPDATE users SET locale = ? WHERE id = ?').bind(locale, id).run();
}

export async function setTzOffset(db: D1Database, id: number, minutes: number): Promise<void> {
  await db.prepare('UPDATE users SET tz_offset = ? WHERE id = ?').bind(minutes, id).run();
}
