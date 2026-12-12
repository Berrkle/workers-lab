import { requireAdminChat } from '../../../../../workers-engine-tgcloud/tgcloud/lib/admin.js';
import { escapeHtml } from '../../../../../workers-engine-tgcloud/tgcloud/lib/format.js';
import { inlineKeyboard } from '../../../../../workers-engine-tgcloud/tgcloud/lib/keyboard.js';
import { createMessageHandler } from '../../../../../workers-engine-tgcloud/tgcloud/handlers/message.js';

export function parseMinCvss(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return 9.0;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0 || n > 10) {
    throw new Error('CVSS threshold must be between 0.0 and 10.0.');
  }
  return Math.round(n * 10) / 10;
}

export default createMessageHandler({
  helpLines: [
    '/cves — list latest RCE advisories',
    '/subscribe [cvss] — subscribe this chat (admin)',
    '/unsubscribe — unsubscribe this chat (admin)',
  ],
  privacyLines: ['rce-watch stores only subscribed chat IDs and CVSS thresholds.'],
  forgetHooks: [
    async (db, userId) => {
      if (db?.deleteSubscription) await db.deleteSubscription(userId);
    },
  ],
  commands: {
    cves: async (ctx) => {
      const raw = await ctx.kv?.get('rce:latest');
      const list = raw ? JSON.parse(raw) : [];
      if (!list.length) return ctx.reply('No critical RCE advisories cached yet.');
      const top = list.slice(0, 5);
      const text = top.map((a) => `• <b>${escapeHtml(a.id)}</b> — ${escapeHtml(a.title)}`).join('\n');
      const kb = inlineKeyboard(top.map((a) => [{ text: a.id, data: `cve:${a.id}` }]));
      return ctx.reply(`<b>Latest RCE / KEV advisories</b>\n\n${text}`, { parse_mode: 'HTML', reply_markup: kb });
    },
    subscribe: async (ctx, cmd) => {
      requireAdminChat(ctx.message.from.id, ctx.env?.ADMIN_CHAT_IDS);
      const cvss = parseMinCvss(cmd.args);
      await ctx.db?.upsertSubscription?.(ctx.message.chat.id, cvss);
      return ctx.reply(`Subscribed this chat to alerts (min CVSS: ${cvss.toFixed(1)}).`);
    },
    unsubscribe: async (ctx) => {
      requireAdminChat(ctx.message.from.id, ctx.env?.ADMIN_CHAT_IDS);
      await ctx.db?.deleteSubscription?.(ctx.message.chat.id);
      return ctx.reply('Unsubscribed this chat from alerts.');
    },
  },
});
