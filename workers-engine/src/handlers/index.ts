import type { CallbackQuery, InlineQuery, Message, PreCheckoutQuery, UpdateType } from '../bot/types';
import {
  handleCallbackQuery, handleInlineQuery, handleMessage, handlePreCheckout, handleUpdate,
} from '../core/dispatcher';
import type { Bot } from '../engine/bot';
import type { BotContext } from '../lib/context';

type Handler = (payload: unknown, c: BotContext) => Promise<void>;

/**
 * One entry per update type, like tgcloud's handlers/<type>.js: a one-line hand-off to the core dispatcher.
 * Every other type goes to whatever a module registered with `onUpdate(type, …)`.
 */
const SPECIFIC: Partial<Record<UpdateType, Handler>> = {
  message: (m, c) => handleMessage(c.bot.registry, m as Message, c),
  callback_query: (q, c) => handleCallbackQuery(c.bot.registry, q as CallbackQuery, c),
  inline_query: (q, c) => handleInlineQuery(c.bot.registry, q as InlineQuery, c),
  pre_checkout_query: (q, c) => handlePreCheckout(c.bot.registry, q as PreCheckoutQuery, c),
};

export function handlerFor(type: UpdateType): Handler {
  return SPECIFIC[type] ?? ((p, c) => handleUpdate(c.bot.registry, type, p, c));
}

/**
 * The update types setWebhook asks for: messages, buttons, the bot's own membership (blocked/unblocked), and
 * every type a module registered. Telegram never wakes the worker for anything else.
 */
export function allowedUpdates(bot: Bot): UpdateType[] {
  return [...new Set<UpdateType>(['message', 'callback_query', 'my_chat_member', ...bot.registry.updateTypes()])].sort();
}
