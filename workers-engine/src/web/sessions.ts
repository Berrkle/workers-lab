import { sha256Hex } from '../edge';
import { nowSec } from '../lib/context';

/**
 * Browser sessions, outside Telegram. The browser keeps a random token and sends it as `Authorization: Bearer`;
 * D1 keeps only its SHA-256, so the table cannot be replayed. No cookie: the gateway strips cookies, and a header
 * the page must set on purpose cannot be sent by another site (no CSRF).
 */
export type WebMethod = 'telegram' | 'pin';
export const WEB_SESSION_TTL = 12 * 3600;
export const LINK_CODE_TTL = 10 * 60;

export interface WebSession { user_id: number; method: WebMethod; email: string | null; expires_at: number }

/** 32 random bytes, base64url: 256 bits nobody can guess. */
export function newToken(): string {
  const b = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function createWebSession(db: D1Database, userId: number, method: WebMethod, email: string | null = null) {
  const token = newToken();
  const now = nowSec();
  const expiresAt = now + WEB_SESSION_TTL;
  await db
    .prepare('INSERT INTO web_sessions (token_hash, user_id, method, email, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(await sha256Hex(token), userId, method, email, now, expiresAt)
    .run();
  return { token, expiresAt };
}

export async function resolveWebSession(db: D1Database, token: string): Promise<WebSession | null> {
  if (!/^[\w-]{20,100}$/.test(token)) return null;
  return db
    .prepare('SELECT user_id, method, email, expires_at FROM web_sessions WHERE token_hash = ? AND expires_at > ?')
    .bind(await sha256Hex(token), nowSec())
    .first<WebSession>();
}

export async function endWebSession(db: D1Database, token: string): Promise<void> {
  await db.prepare('DELETE FROM web_sessions WHERE token_hash = ?').bind(await sha256Hex(token)).run();
}

/** Every browser of this user signs out (/unlink, and the user's own reset). */
export async function endAllWebSessions(db: D1Database, userId: number): Promise<number> {
  return (await db.prepare('DELETE FROM web_sessions WHERE user_id = ?').bind(userId).run()).meta.changes;
}

/** 8 digits, uniform: rejection sampling, so no digit is likelier than another. */
export function newLinkCode(): string {
  let out = '';
  while (out.length < 8) {
    const [n] = crypto.getRandomValues(new Uint8Array(1));
    if (n! < 250) out += String(n! % 10);
  }
  return out;
}

/** What people type: "1234 5678", "1234-5678". Null when it cannot be a code. */
export function normalizeLinkCode(input: unknown): string | null {
  const s = typeof input === 'string' ? input.replace(/[\s-]/g, '') : '';
  return /^\d{8}$/.test(s) ? s : null;
}

/** One live code per user: a new /link replaces the old one. */
export async function createLinkCode(db: D1Database, userId: number): Promise<{ code: string; expiresAt: number }> {
  const code = newLinkCode();
  const expiresAt = nowSec() + LINK_CODE_TTL;
  await db.batch([
    db.prepare('DELETE FROM link_codes WHERE user_id = ?').bind(userId),
    db.prepare('INSERT INTO link_codes (code_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256Hex(code), userId, expiresAt),
  ]);
  return { code, expiresAt };
}

/** Single use: the DELETE that finds it is the one that redeems it, so two tabs cannot both use one code. */
export async function redeemLinkCode(db: D1Database, code: string): Promise<number | null> {
  const row = await db
    .prepare('DELETE FROM link_codes WHERE code_hash = ? AND expires_at > ? RETURNING user_id')
    .bind(await sha256Hex(code), nowSec())
    .first<{ user_id: number }>();
  return row?.user_id ?? null;
}

export async function identityUser(db: D1Database, provider: string, subject: string): Promise<number | null> {
  const row = await db
    .prepare('SELECT user_id FROM web_identities WHERE provider = ? AND subject = ?')
    .bind(provider, subject)
    .first<{ user_id: number }>();
  return row?.user_id ?? null;
}

/** The email's owner (proven by the PIN) chose this account (proven by the code), so a re-link moves it. */
export async function linkIdentity(db: D1Database, provider: string, subject: string, userId: number): Promise<void> {
  await db
    .prepare(`INSERT INTO web_identities (provider, subject, user_id, created_at) VALUES (?1, ?2, ?3, ?4)
              ON CONFLICT (provider, subject) DO UPDATE SET user_id = ?3, created_at = ?4`)
    .bind(provider, subject, userId, nowSec())
    .run();
}

export async function unlinkAll(db: D1Database, userId: number): Promise<number> {
  return (await db.prepare('DELETE FROM web_identities WHERE user_id = ?').bind(userId).run()).meta.changes;
}

/** Nightly, from the cleanup task. */
export async function sweepWeb(db: D1Database): Promise<{ webSessions: number; linkCodes: number }> {
  const now = nowSec();
  const [s, l] = await db.batch([
    db.prepare('DELETE FROM web_sessions WHERE expires_at <= ?').bind(now),
    db.prepare('DELETE FROM link_codes WHERE expires_at <= ?').bind(now),
  ]);
  return { webSessions: s!.meta.changes, linkCodes: l!.meta.changes };
}
