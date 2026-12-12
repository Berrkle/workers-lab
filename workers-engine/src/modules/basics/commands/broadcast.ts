import type { CommandHandler } from '../../../core/registry';
import { escapeHtml } from '../../../core/format';

/** /broadcast text — admins only (guarded in app/register.ts); the task sends 25 per run. */
export const broadcast: CommandHandler = async (c, cmd) => {
  if (!cmd.args) return c.reply(escapeHtml(c.t('broadcast_usage')));
  await c.core.enqueue('broadcast', { text: cmd.args });
  return c.reply(c.t('broadcast_queued'));
};
