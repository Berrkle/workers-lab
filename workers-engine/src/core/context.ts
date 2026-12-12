import type { BotApi } from '../bot/api';
import type { CallbackQuery, Message, SendMessageParams, Update, User } from '../bot/types';
import type { Env } from '../env';
import type { BotContext } from '../lib/context';
import { markBlocked, type UserRow } from '../lib/users';
import { chunkText } from './format';
import { inlineKeyboard, type Btn } from './keyboard';
import { createLogger, type Logger } from './logger';
import { answerCallbackSafe, editMessageSafe, sendMessageSafe } from './send';
import { cleanSession, sessionKey, type Session } from './session';
import type { InlineKeyboardButton, InlineQueryResultArticle } from '../bot/types';

type Extra = Partial<Omit<SendMessageParams, 'chat_id' | 'text'>>;

/** Messages hide under different names depending on the update type. */
const MESSAGE_KINDS = new Set(['message', 'edited_message', 'channel_post', 'edited_channel_post', 'business_message', 'edited_business_message']);

/**
 * Everything a command, callback, conversation or middleware needs for one update:
 * who and where, the session, the user's row, the locale, and reply helpers that never throw for
 * ordinary chat failures (see core/send.ts). Built once per update by `buildContext`.
 */
export class AppContext<P = unknown> {
  /** set by a middleware or handler that has dealt with the update; the chain stops there */
  responded = false;
  /** set by trackUserMiddleware */
  user: UserRow | null = null;
  /** set by i18nMiddleware */
  locale = 'en';
  t: (key: string, params?: Record<string, unknown>) => string = (key) => key;
  /** set by the inline / pre-checkout dispatchers */
  answerInline?: (results: InlineQueryResultArticle[], extra?: { cache_time?: number }) => Promise<unknown>;
  answerPreCheckout?: (ok: boolean, errorMessage?: string) => Promise<unknown>;

  readonly logger: Logger;
  private callbackAnswered = false;

  constructor(
    readonly kind: string,
    readonly payload: P,
    readonly core: BotContext,
    readonly chatId: number | null,
    readonly userId: number | null,
    readonly from: User | null,
    readonly message: Message | null,
    public session: Session,
    readonly update?: Update,
  ) {
    this.logger = createLogger(`${kind} chat:${chatId ?? '-'} user:${userId ?? '-'}`);
  }

  get env(): Env { return this.core.env; }
  get api(): BotApi { return this.core.api; }
  /** the message text, or '' */
  get text(): string { return this.message && MESSAGE_KINDS.has(this.kind) ? this.message.text ?? '' : ''; }
  /** callback data, or '' */
  get data(): string { return this.kind === 'callback_query' ? (this.payload as CallbackQuery).data ?? '' : ''; }
  get messageId(): number | undefined { return this.message?.message_id; }
  get isPrivate() { return this.message?.chat.type === 'private'; }
  get isGroup() { return this.message?.chat.type === 'group' || this.message?.chat.type === 'supergroup'; }
  get isCallbackAnswered() { return this.callbackAnswered; }

  /** Updates with no chat (inline queries, poll answers) reply in the user's private chat. */
  private get target(): number | null { return this.chatId ?? this.userId; }

  private safe() {
    return {
      logger: this.logger,
      onForbidden: () => { if (this.userId) this.core.waitUntil(markBlocked(this.env.DB, this.userId)); },
    };
  }

  reply(text: string, extra: Extra = {}) {
    if (this.target === null) {
      this.logger.warn('reply without a target, dropped');
      return Promise.resolve(null);
    }
    return sendMessageSafe(this.api, { chat_id: this.target, text, parse_mode: 'HTML', ...extra }, this.safe());
  }

  /** A long text in pieces under Telegram's limit; the extra (keyboard) goes on the last piece. */
  async replyChunked(text: string, extra: Extra = {}) {
    const parts = chunkText(text);
    let last = null;
    for (const [i, part] of parts.entries()) last = await this.reply(part, i === parts.length - 1 ? extra : {});
    return last;
  }

  replyWithKeyboard(text: string, rows: (Btn | InlineKeyboardButton)[][], extra: Extra = {}) {
    return this.reply(text, { reply_markup: inlineKeyboard(rows), ...extra });
  }

  /** Edits the message a button belongs to; anywhere else it replies. */
  edit(text: string, extra: { rows?: (Btn | InlineKeyboardButton)[][] } = {}) {
    if (this.kind !== 'callback_query' || !this.message || this.chatId === null) {
      return this.reply(text, extra.rows ? { reply_markup: inlineKeyboard(extra.rows) } : {});
    }
    return editMessageSafe(this.api, {
      chat_id: this.chatId, message_id: this.message.message_id, text, parse_mode: 'HTML',
      ...(extra.rows ? { reply_markup: inlineKeyboard(extra.rows) } : {}),
    }, this.safe());
  }

  /** Answers the callback query, at most once; the dispatcher answers it anyway if you do not. */
  answer(text?: string, extra: { show_alert?: boolean } = {}) {
    if (this.kind !== 'callback_query' || this.callbackAnswered) return Promise.resolve(null);
    this.callbackAnswered = true;
    return answerCallbackSafe(this.api, { callback_query_id: (this.payload as CallbackQuery).id, ...(text ? { text } : {}), ...extra }, this.safe());
  }

  private get key() { return sessionKey(this.chatId, this.userId); }

  async setState(patch: Session): Promise<Session> {
    this.session = cleanSession({ ...this.session, ...patch });
    await this.core.sessions.set(this.key, this.session);
    return this.session;
  }

  async setSession(next: Session): Promise<void> {
    this.session = cleanSession(next);
    await this.core.sessions.set(this.key, this.session);
  }

  async resetState(): Promise<void> {
    this.session = {};
    await this.core.sessions.delete(this.key);
  }
}

/** Works out chat, user and message for any update type (draft §A), then loads the session. */
export async function buildContext<P>(kind: string, payload: P, core: BotContext): Promise<AppContext<P>> {
  const p = payload as { from?: User; user?: User; chat?: { id: number }; message?: Message } | undefined;
  const message: Message | null = MESSAGE_KINDS.has(kind) ? (payload as Message) : p?.message ?? null;
  const from = p?.from ?? p?.user ?? message?.from ?? null;
  const chatId = message?.chat.id ?? p?.chat?.id ?? null;
  const userId = from?.id ?? null;
  const session = chatId === null && userId === null ? {} : await core.sessions.get(sessionKey(chatId, userId));
  return new AppContext(kind, payload, core, chatId, userId, from, message, session, core.update);
}
