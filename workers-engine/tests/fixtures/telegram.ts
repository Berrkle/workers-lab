/** Fake updates, a recording Bot API and a BotContext without bindings, for testing the controller core. */
import { BotApi, TelegramError } from '../../src/bot/api';
import type { CallbackQuery, InlineQuery, Message, User } from '../../src/bot/types';
import type { Env } from '../../src/env';
import type { BotContext } from '../../src/lib/context';
import { createBot } from '../../src/engine/bot';
import { basics } from '../../src/modules/basics';
import { MemorySessionStore } from '../../src/core/session';

export const fakeUser = (o: Partial<User> = {}): User => ({ id: 42, is_bot: false, first_name: 'Ada', language_code: 'en', ...o });

export const fakeMessage = (text: string, o: Partial<Message> = {}): Message => ({
  message_id: 1, date: 0, chat: { id: 42, type: 'private' }, from: fakeUser(), text, ...o,
});

export const fakeCallback = (data: string, o: Partial<CallbackQuery> = {}): CallbackQuery => ({
  id: 'cb1', from: fakeUser(), message: fakeMessage('menu'), data, ...o,
});

export const fakeInline = (query: string): InlineQuery => ({ id: 'iq1', from: fakeUser(), query, offset: '' });

/** Records every Bot API call; `fail` makes a method throw a TelegramError with that code. */
export class FakeApi extends BotApi {
  readonly calls: { method: string; params: Record<string, unknown> }[] = [];
  fail: Record<string, number> = {};
  constructor() { super('test-token-not-real'); }
  override async call<T>(method: string, params: object = {}): Promise<T> {
    this.calls.push({ method, params: params as Record<string, unknown> });
    const code = this.fail[method];
    if (code) throw new TelegramError(method, code, code === 403 ? 'Forbidden: bot was blocked by the user' : 'Bad Request');
    return (method === 'sendMessage' ? { message_id: this.calls.length } : true) as T;
  }
  sent(method = 'sendMessage') { return this.calls.filter((c) => c.method === method).map((c) => c.params); }
}

/** A D1 stand-in that records statements and returns nothing. Enough for writes the core fires and forgets. */
export function fakeDb() {
  const statements: { sql: string; binds: unknown[] }[] = [];
  const db = {
    statements,
    prepare(sql: string) {
      const st = { sql, binds: [] as unknown[] };
      const bound = {
        bind(...b: unknown[]) { st.binds = b; return bound; },
        async run() { statements.push(st); return { meta: { changes: 0 } }; },
        async first() { statements.push(st); return null; },
        async all() { statements.push(st); return { results: [] }; },
      };
      return bound;
    },
    async batch(stmts: { run?: () => Promise<unknown> }[]) {
      const out = [];
      for (const s of stmts) out.push(s.run ? await s.run() : { meta: { changes: 0 } });
      return out;
    },
  };
  return db;
}

export function fakeCore(env: Partial<Env> = {}) {
  const api = new FakeApi();
  const sessions = new MemorySessionStore();
  const pending: Promise<unknown>[] = [];
  const db = fakeDb();
  const bot = createBot([basics]);
  const core: BotContext = {
    bot,
    env: { BOT_USERNAME: 'WorkersLabBot', ADMIN_CHAT_IDS: '', DB: db as unknown as D1Database, ...env } as Env,
    api,
    sessions,
    enqueue: async () => {},
    waitUntil: (p) => { pending.push(p); },
  };
  return { core, api, sessions, pending, db, bot };
}
