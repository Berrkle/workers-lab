import type { CallbackHandler, CommandHandler } from '../../../core/registry';
import type { AppContext } from '../../../core/context';
import { forgetUser } from '../forget';

/** /forget — asks first; only the button in the user's own chat deletes. */
export const forget: CommandHandler = (c) => {
  if (!c.isPrivate) return c.reply(c.t('private_only'));
  return c.replyWithKeyboard(c.t('forget_confirm'), [[
    { text: c.t('btn_forget_yes'), data: 'forget:yes' },
    { text: c.t('btn_forget_no'), data: 'forget:no' },
  ]]);
};

/** forget:yes / forget:no */
export const forgetCallbacks: CallbackHandler = async (c: AppContext, { rest }) => {
  if (rest !== 'yes' || !c.userId) { await c.answer(); return c.edit(c.t('forget_kept')); }
  await forgetUser(c.core.bot, c.env.DB, c.userId);
  c.session = {};
  await c.answer();
  return c.edit(c.t('forget_done'));
};
