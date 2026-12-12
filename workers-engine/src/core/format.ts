import type { User } from '../bot/types';

/** For parse_mode HTML. */
export const escapeHtml = (s: unknown = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** For parse_mode MarkdownV2: every reserved character gets a backslash. */
export const escapeMarkdown = (s: unknown = '') => String(s).replace(/([_*[\]()~`>#+\-=|{}.!\\])/g, '\\$1');

export function displayName(user: Pick<User, 'first_name' | 'last_name' | 'username'> | null | undefined, fallback = 'there'): string {
  if (!user) return fallback;
  return [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || fallback;
}

/** An HTML mention that works even for users without a username. */
export const userMention = (user: User) => `<a href="tg://user?id=${user.id}">${escapeHtml(displayName(user))}</a>`;

/** Splits text under Telegram's 4096 limit, preferring a newline, then a space. */
export function chunkText(text: string, max = 4000): string[] {
  if (text.length <= max) return [text];
  const chunks: string[] = [];
  let rest = text;
  while (rest.length > max) {
    let cut = rest.lastIndexOf('\n', max);
    if (cut < max * 0.5) cut = rest.lastIndexOf(' ', max);
    if (cut < max * 0.5) cut = max;
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut).trimStart();
  }
  if (rest) chunks.push(rest);
  return chunks;
}
