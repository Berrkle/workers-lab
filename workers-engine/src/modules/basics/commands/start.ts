import type { CommandHandler } from '../../../core/registry';
import { displayName, escapeHtml } from '../../../core/format';
import { parseStartParam } from '../../../core/deeplink';
import { setConversation } from '../../../core/conversation';
import { recordEvent } from '../../../lib/events';
import { appUrl } from '../links';

/** /start, with deep links: `?start=signup` opens the signup conversation, `?start=ref_42` records who invited. */
export const start: CommandHandler = async (c, cmd) => {
  const dl = parseStartParam(cmd.args);
  if (c.userId) c.core.waitUntil(recordEvent(c.env.DB, c.userId, 'start', dl ? { deeplink: dl.raw } : undefined));

  if (dl?.name === 'signup') {
    await setConversation(c, 'signup', { step: 'email' });
    return c.reply(c.t('signup_email'));
  }
  if (dl?.name === 'ref' && /^\d{1,15}$/.test(dl.args[0] ?? '')) {
    if (c.userId) c.core.waitUntil(recordEvent(c.env.DB, c.userId, 'ref', { by: Number(dl.args[0]) }));
    await c.reply(c.t('ref_thanks', { ref: dl.args[0] }));
  }

  await c.resetState();
  const app = c.isPrivate ? appUrl(c.env) : null; // web_app buttons: private chats only
  return c.replyWithKeyboard(c.t('start_hello', { name: escapeHtml(displayName(c.from)) }), [
    [{ text: c.t('btn_whoami'), data: 'menu:whoami' }, { text: c.t('btn_help'), data: 'menu:help' }],
    [{ text: c.t('btn_stats'), data: 'menu:stats' }, { text: c.t('btn_signup'), data: 'flow:signup' }],
    ...(app ? [[{ text: c.t('btn_app'), webApp: app }]] : []),
  ]);
};
