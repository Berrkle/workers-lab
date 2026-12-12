-- Hub deliveries for GitHub webhook de-duplication and user watch preferences
CREATE TABLE IF NOT EXISTS hub_deliveries (
  delivery_id TEXT PRIMARY KEY,
  event TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS hub_watches (
  user_id INTEGER PRIMARY KEY,
  github_handle TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
