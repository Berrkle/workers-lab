import type { CommandHandler } from '../../../core/registry';
import { escapeHtml } from '../../../core/format';
import { formatOffset, parseOffset } from '../../../core/time';
import { setTzOffset } from '../../../lib/users';

/** /tz +3 — stored as minutes east of UTC, used to show reminder times. */
export const tz: CommandHandler = async (c, cmd) => {
  const min = parseOffset(cmd.args);
  if (min === null || !c.userId) return c.reply(escapeHtml(c.t('tz_usage', { current: formatOffset(c.user?.tz_offset ?? 0) })));
  await setTzOffset(c.env.DB, c.userId, min);
  return c.reply(escapeHtml(c.t('tz_set', { tz: formatOffset(min) })));
};
