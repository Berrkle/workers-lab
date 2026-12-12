import type { CallbackHandler } from '../../core/registry';
import { showReminders } from './list';

/** rem:<page> — the « / » buttons under /reminders. */
export const reminderPages: CallbackHandler = async (c, { rest }) => {
  await c.answer();
  return showReminders(c, Number(rest) || 0);
};
