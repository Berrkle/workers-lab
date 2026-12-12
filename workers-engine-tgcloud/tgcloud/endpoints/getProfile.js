export const MINI_APP_CSP =
  "default-src 'self'; script-src 'self' https://telegram.org; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://*.tgcloud.ai; frame-ancestors https://web.telegram.org https://*.telegram.org;";

export async function getProfile(ctx) {
  const user = ctx.user;
  if (!user?.id) {
    const err = new Error('Unauthorized');
    err.status = 401;
    throw err;
  }
  return {
    id: user.id,
    name: [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || 'User',
    username: user.username ?? null,
    via: 'miniapp',
    since: null,
    tzOffset: 0,
  };
}
