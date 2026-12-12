import type { ConversationHandler } from '../../../core/registry';
import { clearConversation, setConversation } from '../../../core/conversation';
import { escapeHtml } from '../../../core/format';
import { maxLength, requireEmail, requireText } from '../../../core/validate';
import { recordEvent } from '../../../lib/events';
import { saveProfile } from '../../../lib/profiles';

/** email → display name → saved to `profiles`. A bad answer throws UserError: the step stays, the user tries again. */
export const signup: ConversationHandler = async (c, conv) => {
  if (conv.step === 'email') {
    const email = requireEmail(c.text, c.t('signup_bad_email'));
    await setConversation(c, 'signup', { step: 'name', email });
    return c.reply(c.t('signup_name'));
  }
  if (conv.step === 'name' && c.userId) {
    const name = maxLength(requireText(c.text, c.t('signup_bad_name')), 50, c.t('signup_bad_name'));
    const email = String(conv.email ?? '');
    await saveProfile(c.env.DB, c.userId, { displayName: name, email });
    c.core.waitUntil(recordEvent(c.env.DB, c.userId, 'signup'));
    await clearConversation(c);
    return c.reply(c.t('signup_done', { name: escapeHtml(name), email: escapeHtml(email) }));
  }
  await clearConversation(c);
  return c.reply(c.t('signup_broken'));
};
