import type { BotApi } from '../bot/api';
import type { Chat } from '../bot/types';

/** Chat lookups that return null/false instead of throwing. */

export async function getChat(api: BotApi, chatId: number | string): Promise<Chat | null> {
  try { return await api.getChat({ chat_id: chatId }); } catch { return null; }
}

export async function getMemberCount(api: BotApi, chatId: number | string): Promise<number | null> {
  try { return await api.getChatMemberCount({ chat_id: chatId }); } catch { return null; }
}

export async function leaveChat(api: BotApi, chatId: number | string): Promise<boolean> {
  try { await api.leaveChat({ chat_id: chatId }); return true; } catch { return false; }
}

export async function isBotInChat(api: BotApi, chatId: number | string): Promise<boolean> {
  try {
    const me = await api.getMe();
    const m = await api.getChatMember({ chat_id: chatId, user_id: me.id });
    return m.status !== 'left' && m.status !== 'kicked';
  } catch {
    return false;
  }
}
