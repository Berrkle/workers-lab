const encoder = new TextEncoder();

/**
 * Build an inline_keyboard markup while enforcing Telegram's 64-byte callback_data limit.
 */
export function inlineKeyboard(rows) {
  return {
    inline_keyboard: rows.map((row) =>
      row.map((btn) => {
        if (btn.data !== undefined) {
          const bytes = encoder.encode(btn.data).length;
          if (bytes > 64) {
            throw new Error(`callback_data exceeds 64 bytes (${bytes}): ${btn.data}`);
          }
          return { text: btn.text, callback_data: btn.data };
        }
        if (btn.url !== undefined) return { text: btn.text, url: btn.url };
        throw new Error('Button must define either data or url');
      }),
    ),
  };
}
