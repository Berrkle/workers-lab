import type { UpdateType } from '../bot/types';
import type { ParsedCommand } from './command';
import type { AppContext } from './context';
import type { ConversationState } from './session';

export type Next = () => Promise<void>;
export type Middleware = (c: AppContext, next: Next) => Promise<void> | void;
export type CommandHandler = (c: AppContext, cmd: ParsedCommand) => Promise<unknown>;
export type CallbackHandler = (c: AppContext, a: { data: string; rest: string }) => Promise<unknown>;
export type TextHandler = (c: AppContext, a: { text: string; params: string[] | null }) => Promise<unknown>;
export type UpdateHandler = (c: AppContext) => Promise<unknown>;
export type ConversationHandler = (c: AppContext, conv: ConversationState) => Promise<unknown>;
export type TextMatch = string | RegExp | ((text: string) => boolean);

/**
 * What the bot answers to: commands, callback data (exact and by prefix), text, any update type,
 * conversations, middleware and a fallback. One instance per bot (engine/bot.ts#createBot); tests build their own.
 */
export class Registry {
  readonly middlewares: Middleware[] = [];
  private readonly commands = new Map<string, CommandHandler>();
  private readonly callbacks = new Map<string, CallbackHandler>();
  private readonly prefixes: { prefix: string; handler: CallbackHandler }[] = [];
  private readonly texts: { match: TextMatch; handler: TextHandler }[] = [];
  private readonly updates = new Map<string, UpdateHandler>();
  private readonly conversations = new Map<string, ConversationHandler>();
  private fallback: TextHandler | null = null;
  private voiceHandler: UpdateHandler | null = null;

  use(mw: Middleware): this { this.middlewares.push(mw); return this; }

  onCommand(name: string, h: CommandHandler): this { this.commands.set(name.toLowerCase(), h); return this; }
  getCommand(name: string) { return this.commands.get(name.toLowerCase()); }
  commandNames() { return [...this.commands.keys()]; }

  onCallback(data: string, h: CallbackHandler): this { this.callbacks.set(data, h); return this; }
  getCallback(data: string) { return this.callbacks.get(data); }

  /** `menu:` matches `menu:stats`; the longest prefix wins. */
  onCallbackPrefix(prefix: string, h: CallbackHandler): this {
    this.prefixes.push({ prefix, handler: h });
    this.prefixes.sort((a, b) => b.prefix.length - a.prefix.length);
    return this;
  }
  findCallbackPrefix(data: string) {
    const hit = this.prefixes.find((p) => data.startsWith(p.prefix));
    return hit ? { handler: hit.handler, rest: data.slice(hit.prefix.length) } : null;
  }

  onText(match: TextMatch, h: TextHandler): this { this.texts.push({ match, handler: h }); return this; }
  findText(text: string): { handler: TextHandler; params: string[] | null } | null {
    for (const { match, handler } of this.texts) {
      if (typeof match === 'function') { if (match(text)) return { handler, params: null }; }
      else if (match instanceof RegExp) { const m = text.match(match); if (m) return { handler, params: m.slice(1) }; }
      else if (match === text) return { handler, params: null };
    }
    return null;
  }

  setFallback(h: TextHandler): this { this.fallback = h; return this; }
  getFallback() { return this.fallback; }

  onVoice(h: UpdateHandler): this { this.voiceHandler = h; return this; }
  getVoice() { return this.voiceHandler; }

  /** Any update type other than message and callback_query. It also needs a handlers/<type>.ts entry. */
  onUpdate(type: UpdateType, h: UpdateHandler): this { this.updates.set(type, h); return this; }
  getUpdate(type: string) { return this.updates.get(type); }
  /** The update types registered with onUpdate (and its aliases): setWebhook adds them to allowed_updates. */
  updateTypes(): UpdateType[] { return [...this.updates.keys()] as UpdateType[]; }

  onEditedMessage(h: UpdateHandler) { return this.onUpdate('edited_message', h); }
  onChannelPost(h: UpdateHandler) { return this.onUpdate('channel_post', h); }
  onEditedChannelPost(h: UpdateHandler) { return this.onUpdate('edited_channel_post', h); }
  onInlineQuery(h: UpdateHandler) { return this.onUpdate('inline_query', h); }
  onPreCheckoutQuery(h: UpdateHandler) { return this.onUpdate('pre_checkout_query', h); }
  onMyChatMember(h: UpdateHandler) { return this.onUpdate('my_chat_member', h); }
  onChatMember(h: UpdateHandler) { return this.onUpdate('chat_member', h); }
  onChatJoinRequest(h: UpdateHandler) { return this.onUpdate('chat_join_request', h); }
  onBusinessMessage(h: UpdateHandler) { return this.onUpdate('business_message', h); }

  onConversation(name: string, h: ConversationHandler): this { this.conversations.set(name, h); return this; }
  getConversation(name: string) { return this.conversations.get(name); }
}
