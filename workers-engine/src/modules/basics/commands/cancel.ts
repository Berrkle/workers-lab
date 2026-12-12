import type { CommandHandler } from '../../../core/registry';
import { clearConversation } from '../../../core/conversation';

export const cancel: CommandHandler = async (c) => {
  if (!c.session.conv) return c.reply(c.t('cancel_none'));
  await clearConversation(c);
  return c.reply(c.t('cancel_done'));
};
