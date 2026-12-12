import { forgetUserData } from '../lib/privacy.js';

export function createCallbackHandler(opts = {}) {
  const { callbacks = {}, forgetHooks = [] } = opts;
  return async function onCallbackQuery(ctx) {
    const q = ctx.callback_query;
    if (!q?.data || !q.from) return;

    if (q.data === 'forget:confirm') {
      await forgetUserData(ctx.db, q.from.id, forgetHooks);
      await ctx.answerCallbackQuery({ text: 'Your data has been deleted.' });
      return ctx.reply('Your stored data has been deleted.');
    }

    for (const [prefix, fn] of Object.entries(callbacks)) {
      if (q.data === prefix || q.data.startsWith(prefix)) {
        return fn(ctx, q.data.slice(prefix.length));
      }
    }
    return ctx.answerCallbackQuery();
  };
}

export default createCallbackHandler();
