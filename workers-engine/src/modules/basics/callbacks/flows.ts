import type { CallbackHandler } from '../../../core/registry';
import { setConversation } from '../../../core/conversation';

/** flow:signup — starts a conversation from a button. */
export const flows: CallbackHandler = async (c, { rest }) => {
  if (rest === 'signup') {
    await setConversation(c, 'signup', { step: 'email' });
    await c.answer();
    return c.edit(c.t('signup_email'));
  }
  return c.answer(c.t('menu_unknown'));
};
