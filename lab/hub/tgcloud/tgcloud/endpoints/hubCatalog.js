const CSP_HEADER = "default-src 'self'; script-src 'self' https://telegram.org; frame-ancestors https://web.telegram.org";

export async function hubCatalog(_req, ctx) {
  const items = (await ctx.kv?.get('hub:catalog', 'json')) ?? [];
  return {
    status: 200,
    headers: { 'content-type': 'application/json', 'content-security-policy': CSP_HEADER },
    body: JSON.stringify({ ok: true, items }),
  };
}
