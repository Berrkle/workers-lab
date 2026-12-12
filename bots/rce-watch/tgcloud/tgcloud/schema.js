export const schema = {
  rce_subscriptions: {
    chat_id: 'integer primary key',
    min_cvss: 'real not null default 9.0',
    created_at: 'integer not null',
  },
};
