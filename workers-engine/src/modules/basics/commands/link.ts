import type { CommandHandler } from '../../../core/registry';
import { LINK_CODE_TTL, createLinkCode } from '../../../web/sessions';
import { pinUrl } from '../links';

/**
 * /link — an 8-digit code for linking an email to this account. The email side is proven by Cloudflare's
 * one-time PIN; this side by the code, which only the account's owner sees, in their private chat.
 */
export const link: CommandHandler = async (c) => {
  if (!c.isPrivate || !c.userId) return c.reply(c.t('private_only'));
  const { code } = await createLinkCode(c.env.DB, c.userId);
  const text = c.t('link_code', { code: `${code.slice(0, 4)} ${code.slice(4)}`, minutes: LINK_CODE_TTL / 60 });
  const url = pinUrl(c.env);
  return url ? c.replyWithKeyboard(text, [[{ text: c.t('btn_pin'), url }]]) : c.reply(text);
};
