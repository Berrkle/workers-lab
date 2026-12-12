import type { AppContext } from '../../../core/context';
import type { CommandHandler } from '../../../core/registry';
import { escapeHtml } from '../../../core/format';
import { formatOffset } from '../../../core/time';

/**
 * The settings screen; the buttons are handled in callbacks/settings.ts.
 * The language button is written in the language it switches to, so someone stuck in the wrong one can read it.
 */
export function showSettings(c: AppContext) {
  const conv = c.session.conv;
  return c.edit(
    c.t('settings_title', {
      locale: c.t('lang_name'), // the language's own name, not its code

      tz: formatOffset(c.user?.tz_offset ?? 0),
      state: conv ? escapeHtml(`${conv.name}/${conv.step ?? ''}`) : c.t('settings_idle'),
    }),
    { rows: [[{ text: c.t('btn_lang'), data: 'settings:lang' }], [{ text: c.t('btn_reset'), data: 'settings:reset' }], [{ text: c.t('btn_back'), data: 'menu:help' }]] },
  );
}

export const settings: CommandHandler = (c) => showSettings(c);
