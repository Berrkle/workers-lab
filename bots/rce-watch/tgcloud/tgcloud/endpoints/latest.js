export async function latest(ctx) {
  const raw = await ctx.kv?.get('rce:latest');
  return { advisories: raw ? JSON.parse(raw) : [] };
}
