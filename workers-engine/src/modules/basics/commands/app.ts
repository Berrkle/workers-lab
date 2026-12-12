import type { CommandHandler } from '../../../core/registry';
import { appUrl } from '../links';

/** /app — opens the Mini App. web_app buttons work only in a private chat; elsewhere, say so. */
export const app: CommandHandler = (c) => {
  const url = appUrl(c.env);
  if (!url) return c.reply(c.t('app_unavailable'));
  if (!c.isPrivate) return c.reply(c.t('private_only'));
  return c.replyWithKeyboard(c.t('app_open'), [[{ text: c.t('btn_app'), webApp: url }]]);
};
