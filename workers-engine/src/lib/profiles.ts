import { nowSec } from './context';

export interface ProfileRow {
  user_id: number;
  display_name: string | null;
  email: string | null;
  settings: string | null;
  updated_at: number;
}

export const getProfile = (db: D1Database, userId: number) =>
  db.prepare('SELECT * FROM profiles WHERE user_id = ?').bind(userId).first<ProfileRow>();

/** Sets only the fields given. */
export async function saveProfile(db: D1Database, userId: number, p: { displayName?: string; email?: string }): Promise<void> {
  await db
    .prepare(`INSERT INTO profiles (user_id, display_name, email, updated_at) VALUES (?1, ?2, ?3, ?4)
              ON CONFLICT (user_id) DO UPDATE SET display_name = COALESCE(?2, display_name), email = COALESCE(?3, email), updated_at = ?4`)
    .bind(userId, p.displayName ?? null, p.email ?? null, nowSec())
    .run();
}

export async function deleteProfile(db: D1Database, userId: number): Promise<void> {
  await db.prepare('DELETE FROM profiles WHERE user_id = ?').bind(userId).run();
}
