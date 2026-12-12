export async function refreshCatalog(ctx) {
  const url = ctx.env?.CATALOG_URL ?? 'https://raw.githubusercontent.com/keyvanarasteh/workers-lab/master/catalog.json';
  const res = await fetch(url, { headers: { 'user-agent': 'workers-lab-hub-tgcloud' } });
  if (!res.ok) return { ok: false, status: res.status };
  const data = await res.json();
  const bots = Array.isArray(data.bots) ? data.bots : [];
  const reservations = Array.isArray(data.reservations) ? data.reservations : [];
  const items = [
    ...bots.map((b) => ({ id: b.id, title: b.name, course: b.course, status: 'done', github: b.author?.github })),
    ...reservations.map((r) => ({ id: r.id, title: r.slug ?? r.id, course: r.course ?? 'BGT207', status: r.status, github: r.github })),
  ];
  await ctx.kv?.put('hub:catalog', JSON.stringify(items), { expirationTtl: 86400 });
  return { ok: true, count: items.length };
}
