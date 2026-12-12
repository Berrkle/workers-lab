import type { CallbackHandler } from '../../../core/registry';
import { deleteProfile } from '../../../lib/profiles';
import { setLocale } from '../../../lib/users';
import { showSettings } from '../commands/settings';

/** settings:lang toggles Turkish/English and stores it; settings:reset forgets session, signup and language. */
export const settingsCallbacks: CallbackHandler = async (c, { rest }) => {
  if (!c.userId) return c.answer();
  if (rest === 'lang') {
    const next = c.locale === 'tr' ? 'en' : 'tr';
    await setLocale(c.env.DB, c.userId, next);
    c.locale = next;
    c.t = (key, params) => c.core.bot.locales.t(next, key, params);
    await c.answer(c.t('lang_set'));
    return showSettings(c);
  }
  if (rest === 'reset') {
    await Promise.all([c.resetState(), deleteProfile(c.env.DB, c.userId), setLocale(c.env.DB, c.userId, null)]);
    await c.answer();
    return c.edit(c.t('reset_done'));
  }
  return c.answer(c.t('menu_unknown'));
};
