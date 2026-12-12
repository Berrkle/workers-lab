/**
 * Parse comma-separated ADMIN_CHAT_IDS and check whether a userId is an admin.
 * Empty ADMIN_CHAT_IDS = closed to everyone (fail closed).
 */
export function adminIds(raw) {
  return new Set(
    String(raw ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^\d+$/.test(s))
      .map(Number),
  );
}

export function isAdmin(userId, rawAdminIds) {
  if (typeof userId !== 'number') return false;
  return adminIds(rawAdminIds).has(userId);
}

export function requireAdminChat(userId, rawAdminIds) {
  if (!isAdmin(userId, rawAdminIds)) {
    const err = new Error('Admins only.');
    err.status = 403;
    throw err;
  }
}
