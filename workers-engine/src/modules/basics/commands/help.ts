import type { CommandHandler } from '../../../core/registry';
import { escapeHtml } from '../../../core/format';

/** /help — generated from every module's `commands`, in the user's language; admin commands left out. */
export const help: CommandHandler = (c) => {
  const fallback = c.core.bot.locales.fallback;
  const lines = c.core.bot.commands
    .filter((s) => !s.admin)
    .map((s) => `/${s.command} — ${escapeHtml(s.description[c.locale] ?? s.description[fallback] ?? '')}`);
  return c.reply(`${c.t('help_head')}\n\n${lines.join('\n')}`);
};
