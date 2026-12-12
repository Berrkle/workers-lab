/**
 * Escape HTML special characters for Telegram HTML parse_mode.
 * External or user-supplied text is always treated as data.
 */
export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Split a long message into Telegram-safe chunks (default <= 4000 chars).
 */
export function chunkText(text, maxLen = 4000) {
  const s = String(text ?? '');
  if (s.length <= maxLen) return [s];
  const out = [];
  for (let i = 0; i < s.length; i += maxLen) out.push(s.slice(i, i + maxLen));
  return out;
}
