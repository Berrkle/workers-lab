import { defineEndpoint } from '../../core/endpoint';
import { pendingReminders } from './store';
import type { EndpointContext } from '../../endpoints/types';

export const listReminders = defineEndpoint('listReminders', async (input: Record<string, unknown>, c: EndpointContext) => {
  const limit = Math.min(50, Math.max(1, Number(input.limit ?? 20) || 20));
  return { reminders: await pendingReminders(c.env.DB, c.user.id, limit) };
});
