import type { InlineKeyboardButton, InlineKeyboardMarkup, ReplyKeyboardMarkup } from '../bot/types';

/** A short button spec: `{ text, data }` (callback), `{ text, url }` or `{ text, webApp }`. */
export interface Btn {
  text: string;
  data?: string;
  url?: string;
  webApp?: string;
}

export const btn = (text: string, data?: string): InlineKeyboardButton => ({ text, callback_data: data ?? text });
export const urlBtn = (text: string, url: string): InlineKeyboardButton => ({ text, url });
export const webAppBtn = (text: string, url: string): InlineKeyboardButton => ({ text, web_app: { url } });

const isTelegramShaped = (b: Btn | InlineKeyboardButton): b is InlineKeyboardButton =>
  'callback_data' in b || 'web_app' in b || ('url' in b && !('data' in b) && !('webApp' in b));

/** Rows of short specs or ready Telegram buttons → reply_markup. callback_data is capped at Telegram's 64 bytes. */
export function inlineKeyboard(rows: (Btn | InlineKeyboardButton)[][]): InlineKeyboardMarkup {
  return {
    inline_keyboard: rows.map((row) =>
      row.map((b) => {
        if (isTelegramShaped(b)) return b;
        const out: InlineKeyboardButton = { text: b.text };
        if (b.data !== undefined) {
          if (new TextEncoder().encode(b.data).length > 64) throw new Error(`callback data over 64 bytes: ${b.data}`);
          out.callback_data = b.data;
        }
        if (b.url !== undefined) out.url = b.url;
        if (b.webApp !== undefined) out.web_app = { url: b.webApp };
        return out;
      }),
    ),
  };
}

export const removeKeyboard = () => ({ remove_keyboard: true as const });

export function replyKeyboard(
  rows: (string | { text: string })[][],
  opts: { resize?: boolean; oneTime?: boolean; persistent?: boolean; placeholder?: string } = {},
): ReplyKeyboardMarkup {
  return {
    keyboard: rows.map((row) => row.map((b) => ({ text: typeof b === 'string' ? b : b.text }))),
    resize_keyboard: opts.resize ?? true,
    one_time_keyboard: opts.oneTime ?? false,
    is_persistent: opts.persistent ?? false,
    ...(opts.placeholder ? { input_field_placeholder: opts.placeholder } : {}),
  };
}

export const forceReply = (opts: { placeholder?: string } = {}) => ({
  force_reply: true as const,
  ...(opts.placeholder ? { input_field_placeholder: opts.placeholder } : {}),
});
