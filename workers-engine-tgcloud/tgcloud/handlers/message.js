import { escapeHtml } from '../lib/format.js';
import { inlineKeyboard } from '../lib/keyboard.js';
import { forgetUserData, privacyText } from '../lib/privacy.js';
import { rateLimit } from '../lib/ratelimit.js';

export function parseCommand(text) {
  const s = String(text ?? '').trim();
  if (!s.startsWith('/')) return null;
  const [head, ...rest] = s.split(/\s+/);
  const name = head.slice(1).split('@')[0].toLowerCase();
  if (!name) return null;
  return { name, args: rest.join(' ') };
}

export function createMessageHandler(opts = {}) {
  const { commands = {}, helpLines = [], privacyLines = [], forgetHooks = [] } = opts;
  return async function onMessage(ctx) {
    const msg = ctx.message;
    if (!msg?.text || !msg.from) return;

    if (ctx.kv) {
      const ok = await rateLimit(ctx.kv, `msg:${msg.from.id}`, 20, 60);
      if (!ok) return ctx.reply('Too many requests. Please wait a minute.');
    }

    const cmd = parseCommand(msg.text);
    if (!cmd) return;

    if (cmd.name === 'start' || cmd.name === 'help') {
      const lines = [
        `<b>${escapeHtml(ctx.botName || 'workers-lab bot')}</b>`,
        '/help — show commands',
        '/privacy — stored data',
        '/forget — delete your data',
        ...helpLines.map((l) => escapeHtml(l)),
      ];
      return ctx.reply(lines.join('\n'), { parse_mode: 'HTML' });
    }

    if (cmd.name === 'privacy') {
      return ctx.reply(privacyText(privacyLines), { parse_mode: 'HTML' });
    }

    if (cmd.name === 'forget') {
      const kb = inlineKeyboard([[{ text: 'Confirm delete', data: 'forget:confirm' }]]);
      return ctx.reply('Delete all stored data for your account?', { reply_markup: kb });
    }

    const custom = commands[cmd.name];
    if (custom) return custom(ctx, cmd);
    return ctx.reply('Unknown command. Send /help.');
  };
}

export default createMessageHandler();
