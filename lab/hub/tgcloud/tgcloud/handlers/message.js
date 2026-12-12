import { escapeHtml } from '../../../../../workers-engine-tgcloud/tgcloud/lib/format.js';
import { isAdmin } from '../../../../../workers-engine-tgcloud/tgcloud/lib/admin.js';
import { rateLimit } from '../../../../../workers-engine-tgcloud/tgcloud/lib/ratelimit.js';
import { privacyText, forgetUserData } from '../../../../../workers-engine-tgcloud/tgcloud/lib/privacy.js';

export const HUB_PRIVACY_LINES = [
  'Optional GitHub handle link (hub_watches) — deleted by /forget.',
];

export async function onMessage(ctx) {
  const text = (ctx.message?.text ?? '').trim();
  const userId = ctx.from?.id ?? ctx.chat?.id;
  if (!userId || !text.startsWith('/')) return;

  if (ctx.kv && !(await rateLimit(ctx.kv, `hub:${userId}`, 20, 60))) {
    await ctx.reply('Too many requests. Please wait a minute.');
    return;
  }

  const [rawCmd, ...args] = text.slice(1).split(/\s+/);
  const cmd = rawCmd.split('@')[0].toLowerCase();

  if (cmd === 'privacy') {
    await ctx.reply(privacyText(HUB_PRIVACY_LINES), { parse_mode: 'HTML' });
    return;
  }
  if (cmd === 'forget') {
    await forgetUserData(ctx.db, userId, [
      async (db, uid) => {
        if (db?.run) await db.run('DELETE FROM hub_watches WHERE user_id = ?', [uid]);
      },
    ]);
    await ctx.reply('Your stored hub data has been deleted.', { parse_mode: 'HTML' });
    return;
  }
  if (cmd === 'tasks') {
    const rows = (await ctx.kv?.get('hub:catalog', 'json')) ?? [];
    if (!Array.isArray(rows) || rows.length === 0) {
      await ctx.reply('<b>workers-lab Tasks</b>\nNo cached tasks yet. Run <code>refreshCatalog</code>.', { parse_mode: 'HTML' });
      return;
    }
    const lines = rows.slice(0, 15).map(
      (t) => `• <code>${escapeHtml(t.id)}</code> [${escapeHtml(t.course)}] — ${escapeHtml(t.title)} (<i>${escapeHtml(t.status)}</i>)`
    );
    await ctx.reply(`<b>workers-lab Tasks</b>\n\n${lines.join('\n')}`, { parse_mode: 'HTML' });
    return;
  }
  if (cmd === 'task') {
    const id = (args[0] ?? '').toUpperCase();
    if (!/^(WRK|WPT)-[0-9]{2}$/.test(id)) {
      await ctx.reply('Usage: /task WRK-01 or /task WPT-01');
      return;
    }
    const rows = (await ctx.kv?.get('hub:catalog', 'json')) ?? [];
    const item = Array.isArray(rows) ? rows.find((t) => t.id === id) : null;
    if (!item) {
      await ctx.reply(`Task <code>${escapeHtml(id)}</code> is available in tasks/TASKS.md.`, { parse_mode: 'HTML' });
      return;
    }
    await ctx.reply(`<b>${escapeHtml(item.id)} — ${escapeHtml(item.title)}</b>\nCourse: ${escapeHtml(item.course)}\nStatus: ${escapeHtml(item.status)}`, { parse_mode: 'HTML' });
    return;
  }
  if (cmd === 'status') {
    const handle = (args[0] ?? '').replace(/^@/, '');
    if (!/^[a-zA-Z0-9-]{1,39}$/.test(handle)) {
      await ctx.reply('Usage: /status <github-username>');
      return;
    }
    const rows = (await ctx.kv?.get('hub:catalog', 'json')) ?? [];
    const matches = Array.isArray(rows) ? rows.filter((t) => t.github?.toLowerCase() === handle.toLowerCase()) : [];
    if (matches.length === 0) {
      await ctx.reply(`No active reservation found for @${escapeHtml(handle)}.`, { parse_mode: 'HTML' });
      return;
    }
    const lines = matches.map((m) => `• <code>${escapeHtml(m.id)}</code> — ${escapeHtml(m.status)}`);
    await ctx.reply(`<b>Status for @${escapeHtml(handle)}</b>\n${lines.join('\n')}`, { parse_mode: 'HTML' });
    return;
  }
  if (cmd === 'refresh') {
    if (!isAdmin(userId, ctx.env?.ADMIN_CHAT_IDS)) {
      await ctx.reply('Admin only.');
      return;
    }
    await ctx.reply('Catalog refresh queued.');
  }
}
