import type { CallbackHandler } from '../../../core/registry';
import { escapeHtml } from '../../../core/format';
import { countEvents } from '../../../lib/events';
import { getProfile } from '../../../lib/profiles';
import { whoamiText } from '../commands/whoami';
import { help } from '../commands/help';

/** menu:whoami, menu:help, menu:stats — the buttons under /start. */
export const menu: CallbackHandler = async (c, { rest }) => {
  if (rest === 'whoami') { await c.answer(); return c.reply(whoamiText(c)); }
  if (rest === 'help') { await c.answer(); return help(c, { name: 'help', mention: null, args: '' } as never); }
  if (rest === 'stats' && c.userId) {
    const [events, profile] = await Promise.all([countEvents(c.env.DB, c.userId), getProfile(c.env.DB, c.userId)]);
    await c.answer();
    return c.edit(c.t('stats', {
      events,
      signup: profile?.display_name ? c.t('signup_yes', { name: escapeHtml(profile.display_name) }) : c.t('signup_no'),
    }));
  }
  return c.answer(c.t('menu_unknown'));
};
