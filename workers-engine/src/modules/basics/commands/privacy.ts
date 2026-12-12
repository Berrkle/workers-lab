import type { CommandHandler } from '../../../core/registry';
import { escapeHtml } from '../../../core/format';

/** /privacy — what this bot stores: the engine's part, then one line per module that declared `privacy`. */
export const privacy: CommandHandler = (c) => {
  const fallback = c.core.bot.locales.fallback;
  const modules = c.core.bot.modules
    .filter((m) => m.name !== 'basics' && m.privacy)
    .map((m) => `• <b>${escapeHtml(m.name)}</b>: ${escapeHtml(m.privacy![c.locale] ?? m.privacy![fallback] ?? '')}`);
  return c.reply([c.t('privacy_head'), '', `• ${c.t('privacy_basics')}`, ...modules, '', c.t('privacy_footer')].join('\n'));
};
