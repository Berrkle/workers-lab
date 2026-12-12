-- reminders module. A cron run picks the due ones and queues sendReminder; queued_at/sent_at make it run once.
CREATE TABLE IF NOT EXISTS reminders (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL,
  chat_id     INTEGER NOT NULL,
  text        TEXT NOT NULL,
  due_at      INTEGER NOT NULL,
  queued_at   INTEGER,
  sent_at     INTEGER,
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS reminders_due ON reminders (sent_at, queued_at, due_at);
CREATE INDEX IF NOT EXISTS reminders_user ON reminders (user_id, sent_at);
