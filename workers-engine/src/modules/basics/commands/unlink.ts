import type { CommandHandler } from '../../../core/registry';
import { endAllWebSessions, unlinkAll } from '../../../web/sessions';

/** /unlink — removes every linked email and signs every browser out. The way back from a link you did not make. */
export const unlink: CommandHandler = async (c) => {
  if (!c.userId) return;
  const [emails, sessions] = await Promise.all([unlinkAll(c.env.DB, c.userId), endAllWebSessions(c.env.DB, c.userId)]);
  return c.reply(c.t('unlink_done', { emails, sessions }));
};
