import { nowUtc } from './time';

/** A conversation in progress: its name, its step and whatever it has collected so far. */
export interface ConversationState {
  name: string;
  step?: string;
  [field: string]: unknown;
}

export interface Session {
  conv?: ConversationState;
  [field: string]: unknown;
}

export interface SessionStore {
  get(key: string): Promise<Session>;
  set(key: string, session: Session): Promise<void>;
  delete(key: string): Promise<void>;
}

export const DEFAULT_SESSION_TTL = 60 * 60;

/** Updates without a chat (inline queries, poll answers) use the user's own key. */
export const sessionKey = (chatId: number | null, userId: number | null) =>
  `session:${chatId ?? `u${userId ?? 0}`}:${userId ?? 0}`;

/** Drops undefined fields, so `setState({ conv: undefined })` really removes the conversation. */
export const cleanSession = (s: Session): Session =>
  Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)) as Session;

/**
 * Sessions in D1. A read refreshes the expiry in the same statement, so an active conversation does not
 * die mid-flow; an empty session is deleted. D1, not KV: the next message must see the last write.
 */
export class D1SessionStore implements SessionStore {
  constructor(private readonly db: D1Database, private readonly ttl = DEFAULT_SESSION_TTL) {}

  async get(key: string): Promise<Session> {
    const now = nowUtc();
    const row = await this.db
      .prepare('UPDATE sessions SET expires_at = ? WHERE key = ? AND expires_at > ? RETURNING data')
      .bind(now + this.ttl, key, now)
      .first<{ data: string }>();
    return row ? (JSON.parse(row.data) as Session) : {};
  }

  async set(key: string, session: Session): Promise<void> {
    const s = cleanSession(session);
    if (!Object.keys(s).length) return this.delete(key);
    await this.db
      .prepare('INSERT INTO sessions (key, data, expires_at) VALUES (?1, ?2, ?3) ON CONFLICT (key) DO UPDATE SET data = ?2, expires_at = ?3')
      .bind(key, JSON.stringify(s), nowUtc() + this.ttl)
      .run();
  }

  async delete(key: string): Promise<void> {
    await this.db.prepare('DELETE FROM sessions WHERE key = ?').bind(key).run();
  }
}

/** For tests and local experiments. */
export class MemorySessionStore implements SessionStore {
  readonly data = new Map<string, Session>();
  async get(key: string) { return { ...(this.data.get(key) ?? {}) }; }
  async set(key: string, s: Session) {
    const c = cleanSession(s);
    if (Object.keys(c).length) this.data.set(key, c);
    else this.data.delete(key);
  }
  async delete(key: string) { this.data.delete(key); }
}
