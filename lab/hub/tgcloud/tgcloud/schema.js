export const schema = {
  hub_catalog: {
    id: 'TEXT PRIMARY KEY',
    course: 'TEXT NOT NULL',
    title: 'TEXT NOT NULL',
    status: 'TEXT NOT NULL',
    github: 'TEXT',
    updated_at: 'INTEGER NOT NULL',
  },
  hub_watches: {
    user_id: 'INTEGER PRIMARY KEY',
    github_handle: 'TEXT NOT NULL',
    updated_at: 'INTEGER NOT NULL',
  },
};
