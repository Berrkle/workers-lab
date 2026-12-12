import { escapeHtml } from './format.js';

export function privacyText(moduleLines = []) {
  const lines = [
    '<b>Privacy</b>',
    '• Core profile: Telegram user ID, username, first name, and language.',
    ...moduleLines.map((l) => `• ${escapeHtml(l)}`),
    '',
    'Send /forget to delete your stored data.',
  ];
  return lines.join('\n');
}

export async function forgetUserData(db, userId, moduleHooks = []) {
  for (const hook of moduleHooks) {
    await hook(db, userId);
  }
  if (db?.deleteUser) {
    await db.deleteUser(userId);
  }
}
