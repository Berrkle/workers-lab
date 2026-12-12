import { defineEndpoint } from '../core/endpoint';
import { getProfile as profileOf } from '../lib/profiles';
import { getUser } from '../lib/users';
import type { EndpointContext } from './types';

export const getProfile = defineEndpoint('getProfile', async (_input: Record<string, unknown>, c: EndpointContext) => {
  const [row, profile] = await Promise.all([getUser(c.env.DB, c.user.id), profileOf(c.env.DB, c.user.id)]);
  return {
    id: c.user.id,
    name: profile?.display_name ?? c.user.first_name,
    username: c.user.username ?? null,
    since: row?.created_at ?? null,
    locale: row?.locale ?? row?.language ?? null,
    tzOffset: row?.tz_offset ?? 0,
    signedUp: Boolean(profile?.display_name),
    via: c.via,
    email: c.via === 'pin' ? c.email : null,
  };
});
