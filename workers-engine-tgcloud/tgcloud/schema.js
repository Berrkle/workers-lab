/**
 * tgcloud storage schema for core user profiles and module tables.
 */
export const schema = {
  users: {
    id: 'integer primary key',
    username: 'text',
    first_name: 'text',
    language: 'text',
    created_at: 'integer',
    seen_at: 'integer',
  },
};
