import type {
  Chat, ChatMember, EditMessageTextParams, InlineQueryResultArticle, Message, SendMessageParams, User,
} from './types';

/** A Bot API error. `retryAfter` is set when Telegram's flood control says to wait. */
export class TelegramError extends Error {
  constructor(
    readonly method: string,
    readonly code: number,
    description: string,
    readonly retryAfter?: number,
  ) {
    super(`${method}: ${code} ${description}`);
  }
  /** 403: the user blocked the bot or left the chat. Stop writing to them. */
  get forbidden() { return this.code === 403; }
  /** 400 "message is not modified": an edit that changes nothing. */
  get notModified() { return this.code === 400 && /not modified/i.test(this.message); }
}

interface ApiResponse<T> {
  ok: boolean;
  result?: T;
  error_code?: number;
  description?: string;
  parameters?: { retry_after?: number };
}

/**
 * The Bot API over fetch. The token is part of the URL, so this class never logs URLs and its
 * errors carry only the method name and Telegram's description.
 */
export class BotApi {
  constructor(private readonly token: string, private readonly base = 'https://api.telegram.org') {}

  async call<T>(method: string, params: object = {}): Promise<T> {
    const res = await fetch(`${this.base}/bot${this.token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(params),
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }))) as ApiResponse<T>;
    if (!body.ok) throw new TelegramError(method, body.error_code ?? res.status, body.description ?? 'error', body.parameters?.retry_after);
    return body.result as T;
  }

  getMe() { return this.call<User>('getMe'); }
  getFile(file_id: string) { return this.call<{ file_id: string; file_path?: string; file_size?: number }>('getFile', { file_id }); }
  async downloadFile(filePath: string): Promise<ArrayBuffer> {
    const res = await fetch(`${this.base}/file/bot${this.token}/${filePath}`, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new TelegramError('downloadFile', res.status, 'file download failed');
    return res.arrayBuffer();
  }
  async sendVoiceBytes(chat_id: number | string, oggBytes: ArrayBuffer, caption?: string, reply_to_message_id?: number): Promise<Message> {
    const form = new FormData();
    form.append('chat_id', String(chat_id));
    form.append('voice', new Blob([oggBytes], { type: 'audio/ogg' }), 'reply.ogg');
    if (caption) form.append('caption', caption.slice(0, 1024));
    if (reply_to_message_id) form.append('reply_to_message_id', String(reply_to_message_id));
    const res = await fetch(`${this.base}/bot${this.token}/sendVoice`, { method: 'POST', body: form, signal: AbortSignal.timeout(15_000) });
    const body = (await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }))) as ApiResponse<Message>;
    if (!body.ok) throw new TelegramError('sendVoice', body.error_code ?? res.status, body.description ?? 'error', body.parameters?.retry_after);
    return body.result as Message;
  }
  sendMessage(p: SendMessageParams) { return this.call<Message>('sendMessage', p); }
  editMessageText(p: EditMessageTextParams) { return this.call<Message | true>('editMessageText', p); }
  answerInlineQuery(p: { inline_query_id: string; results: InlineQueryResultArticle[]; cache_time?: number; is_personal?: boolean }) {
    return this.call<true>('answerInlineQuery', p);
  }
  answerPreCheckoutQuery(p: { pre_checkout_query_id: string; ok: boolean; error_message?: string }) {
    return this.call<true>('answerPreCheckoutQuery', p);
  }
  getChat(p: { chat_id: number | string }) { return this.call<Chat>('getChat', p); }
  getChatMember(p: { chat_id: number | string; user_id: number }) { return this.call<ChatMember>('getChatMember', p); }
  getChatMemberCount(p: { chat_id: number | string }) { return this.call<number>('getChatMemberCount', p); }
  leaveChat(p: { chat_id: number | string }) { return this.call<true>('leaveChat', p); }
  answerCallbackQuery(p: { callback_query_id: string; text?: string; show_alert?: boolean }) { return this.call<true>('answerCallbackQuery', p); }
  setWebhook(p: { url: string; secret_token: string; allowed_updates: string[]; max_connections?: number; drop_pending_updates?: boolean }) {
    return this.call<true>('setWebhook', p);
  }
  deleteWebhook() { return this.call<true>('deleteWebhook', { drop_pending_updates: false }); }
  getWebhookInfo() { return this.call<Record<string, unknown>>('getWebhookInfo'); }
  setMyCommands(p: { commands: { command: string; description: string }[]; language_code?: string }) { return this.call<true>('setMyCommands', p); }
  /** The button next to the message field. `web_app` opens the Mini App; Telegram wants an https URL. */
  setChatMenuButton(p: { chat_id?: number; menu_button: { type: 'web_app'; text: string; web_app: { url: string } } | { type: 'commands' | 'default' } }) {
    return this.call<true>('setChatMenuButton', p);
  }
}
