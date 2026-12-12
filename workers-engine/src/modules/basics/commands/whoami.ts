import type { AppContext } from '../../../core/context';
import type { CommandHandler } from '../../../core/registry';
import { escapeHtml } from '../../../core/format';

/** The lesson in one message: what Telegram vouches for is a signed id, not where you are. */
export function whoamiText(c: AppContext): string {
  const u = c.from;
  const chat = c.message?.chat;
  const rows: [string, string][] = [
    ['id', String(u?.id ?? '—')],
    [c.locale === 'tr' ? 'kullanıcı adı' : 'username', u?.username ? `@${u.username}` : '—'],
    [c.locale === 'tr' ? 'dil' : 'language', u?.language_code ?? '—'],
    ['chat', chat ? `${chat.type} ${chat.id}` : '—'],
  ];
  return `${c.t('whoami_head')}\n\n${rows.map(([k, v]) => `${k}: <code>${escapeHtml(v)}</code>`).join('\n')}`;
}

export const whoami: CommandHandler = (c) => c.reply(whoamiText(c));
