import { TelegramError } from '../bot/api';
import type { CallbackQuery, InlineQuery, Message, PreCheckoutQuery } from '../bot/types';
import type { BotContext } from '../lib/context';
import { parseCommand } from './command';
import { buildContext, type AppContext } from './context';
import { isUserError } from './errors';
import type { Registry } from './registry';

/**
 * Runs the middleware chain. True only when every middleware called next() and none set `responded`,
 * so a middleware that forgets next() stops the update instead of letting it through.
 */
export async function runMiddleware(reg: Registry, c: AppContext): Promise<boolean> {
  let i = 0;
  let reachedEnd = false;
  const next = async (): Promise<void> => {
    if (c.responded) return;
    if (i >= reg.middlewares.length) { reachedEnd = true; return; }
    await reg.middlewares[i++]!(c, next);
  };
  await next();
  return reachedEnd && !c.responded;
}

/** UserError → its message to the user; 400/403 from Telegram → a warning; anything else → logged and a generic reply. */
async function errorBoundary(c: AppContext, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (e) {
    if (isUserError(e)) { await c.reply(e.userMessage).catch(() => null); return; }
    if (e instanceof TelegramError && (e.code === 400 || e.code === 403)) { c.logger.warn('bot api', { error: e.message }); return; }
    c.logger.error('unhandled', { error: e instanceof Error ? e.message : String(e) });
    await c.reply(c.t('error_generic')).catch(() => null);
  }
}

/**
 * Order for a message: middleware → a registered command → the conversation in progress → text matchers → fallback.
 * Commands come before the conversation (the drafts put them after) so /cancel always works mid-flow.
 */
export async function handleMessage(reg: Registry, msg: Message, core: BotContext): Promise<void> {
  const c = await buildContext('message', msg, core);
  await errorBoundary(c, async () => {
    if (!(await runMiddleware(reg, c))) return;

    const cmd = parseCommand(c.text, c.env.BOT_USERNAME);
    const command = cmd && reg.getCommand(cmd.name);
    if (cmd && command) { c.responded = true; await command(c, cmd); return; }

    if (!c.text && msg.voice) {
      const voice = reg.getVoice();
      if (voice) { c.responded = true; await voice(c); return; }
    }

    const conv = c.session.conv;
    if (conv) {
      const h = reg.getConversation(conv.name);
      if (h) { c.responded = true; await h(c, conv); return; }
      await c.setState({ conv: undefined }); // stale: its handler is gone
    }

    const text = reg.findText(c.text);
    if (text) { c.responded = true; await text.handler(c, { text: c.text, params: text.params }); return; }

    const fallback = reg.getFallback();
    if (fallback) { c.responded = true; await fallback(c, { text: c.text, params: null }); return; }
    c.logger.debug('unhandled message');
  });
}

/** Exact data, then the longest prefix. The query is always answered, even when the handler throws. */
export async function handleCallbackQuery(reg: Registry, q: CallbackQuery, core: BotContext): Promise<void> {
  const c = await buildContext('callback_query', q, core);
  try {
    await errorBoundary(c, async () => {
      if (!(await runMiddleware(reg, c))) return;
      const exact = reg.getCallback(c.data);
      if (exact) { c.responded = true; await exact(c, { data: c.data, rest: '' }); return; }
      const pref = reg.findCallbackPrefix(c.data);
      if (pref) { c.responded = true; await pref.handler(c, { data: c.data, rest: pref.rest }); return; }
      c.logger.debug('unhandled callback', { data: c.data });
    });
  } finally {
    if (!c.isCallbackAnswered) await c.answer().catch(() => null);
  }
}

/** Any other update type: middleware, then the handler registered with onUpdate. */
export async function handleUpdate(reg: Registry, type: string, payload: unknown, core: BotContext): Promise<void> {
  const c = await buildContext(type, payload, core);
  await errorBoundary(c, async () => {
    if (!(await runMiddleware(reg, c))) return;
    const h = reg.getUpdate(type);
    if (h) { c.responded = true; await h(c); }
  });
}

/** Inline queries time out after a few seconds: always answered, with no results if nothing else answered. */
export async function handleInlineQuery(reg: Registry, q: InlineQuery, core: BotContext): Promise<void> {
  const c = await buildContext('inline_query', q, core);
  let answered = false;
  c.answerInline = async (results, extra = {}) => {
    if (answered) return null;
    answered = true;
    return core.api.answerInlineQuery({ inline_query_id: q.id, results, cache_time: 300, is_personal: true, ...extra })
      .catch((e: unknown) => c.logger.warn('answerInlineQuery failed', { error: String(e) }));
  };
  try {
    await errorBoundary(c, async () => {
      if (!(await runMiddleware(reg, c))) return;
      const h = reg.getUpdate('inline_query');
      if (h) { c.responded = true; await h(c); }
    });
  } finally {
    if (!answered) await c.answerInline([]);
  }
}

/** A pre-checkout query must be answered within 10 s or the payment fails: anything unanswered is rejected. */
export async function handlePreCheckout(reg: Registry, q: PreCheckoutQuery, core: BotContext): Promise<void> {
  const c = await buildContext('pre_checkout_query', q, core);
  let answered = false;
  c.answerPreCheckout = async (ok, errorMessage) => {
    if (answered) return null;
    answered = true;
    return core.api.answerPreCheckoutQuery({ pre_checkout_query_id: q.id, ok, ...(ok ? {} : { error_message: errorMessage ?? 'Payment declined.' }) });
  };
  try {
    if (!(await runMiddleware(reg, c))) return;
    const h = reg.getUpdate('pre_checkout_query');
    if (h) { c.responded = true; await h(c); }
  } catch (e) {
    c.logger.error('pre_checkout', { error: e instanceof Error ? e.message : String(e) });
  } finally {
    if (!answered) await c.answerPreCheckout(false, 'Something went wrong with the payment.').catch(() => null);
  }
}
