import type { ChatMemberUpdated, InlineQuery } from '../../bot/types';
import type { UpdateHandler } from '../../core/registry';
import { escapeHtml } from '../../core/format';
import { markBlocked } from '../../lib/users';

/** Inline mode (turn it on in BotFather → Bot Settings → Inline Mode): share the course line, or the typed text. */
export const inlineQuery: UpdateHandler = async (c) => {
  const q = (c.payload as InlineQuery).query.trim().slice(0, 200);
  const results = [
    { type: 'article' as const, id: 'tagline', title: c.t('inline_title'), description: c.t('inline_tagline'),
      input_message_content: { message_text: `<b>${escapeHtml(c.t('inline_title'))}</b>\n${escapeHtml(c.t('inline_tagline'))}`, parse_mode: 'HTML' as const } },
    ...(q ? [{ type: 'article' as const, id: 'share', title: c.t('inline_share', { q }), input_message_content: { message_text: q } }] : []),
  ];
  return c.answerInline?.(results);
};

/** The user blocked or unblocked the bot in their private chat: keep `users.blocked` true to it. */
export const myChatMember: UpdateHandler = async (c) => {
  const u = c.payload as ChatMemberUpdated;
  if (u.chat.type !== 'private') return;
  const s = u.new_chat_member.status;
  if (s === 'kicked' || s === 'member') await markBlocked(c.env.DB, u.from.id, s === 'kicked');
};
