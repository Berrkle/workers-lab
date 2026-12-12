import { TelegramError, type BotApi } from '../bot/api';
import type { EditMessageTextParams, Message, SendMessageParams } from '../bot/types';
import type { Logger } from './logger';

/**
 * Sends that do not throw for the ordinary failures of a chat: 400 (bad request, message gone, query too old)
 * and 403 (the user blocked the bot). They log, return null, and call `onForbidden` on a 403 so the caller
 * can mark the user. Flood control (429) and network errors still throw.
 */
export interface SafeOptions {
  logger?: Logger;
  onForbidden?: () => void;
}

function swallow(e: unknown, tag: string, o: SafeOptions): null {
  if (e instanceof TelegramError && (e.code === 400 || e.code === 403)) {
    if (e.forbidden) o.onForbidden?.();
    if (!e.notModified) o.logger?.warn(`${tag} ignored`, { code: e.code, error: e.message });
    return null;
  }
  throw e;
}

export async function sendMessageSafe(api: BotApi, p: SendMessageParams, o: SafeOptions = {}): Promise<Message | null> {
  try { return await api.sendMessage(p); } catch (e) { return swallow(e, 'sendMessage', o); }
}

export async function editMessageSafe(api: BotApi, p: EditMessageTextParams, o: SafeOptions = {}): Promise<Message | true | null> {
  try { return await api.editMessageText(p); } catch (e) { return swallow(e, 'editMessageText', o); }
}

export async function answerCallbackSafe(api: BotApi, p: { callback_query_id: string; text?: string; show_alert?: boolean }, o: SafeOptions = {}) {
  try { return await api.answerCallbackQuery(p); } catch (e) { return swallow(e, 'answerCallbackQuery', o); }
}
