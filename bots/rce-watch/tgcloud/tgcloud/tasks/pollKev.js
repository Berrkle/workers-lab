export async function pollKev(ctx) {
  const url = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
  const res = await fetch(url, { headers: { 'user-agent': 'workers-lab-rce-watch-tgcloud/1.0' } });
  if (!res.ok) return { fetched: 0 };
  const data = await res.json();
  const items = (data.vulnerabilities ?? [])
    .filter((v) => /\b(remote\s+code\s+execution|rce|command\s+injection)\b/i.test(`${v.vulnerabilityName ?? ''} ${v.shortDescription ?? ''}`))
    .slice(0, 15)
    .map((v) => ({
      id: v.cveID,
      title: String(v.vulnerabilityName ?? v.cveID).slice(0, 180),
      source: 'cisa-kev',
      cvss: 9.8,
    }));
  if (items.length && ctx.kv) {
    await ctx.kv.put('rce:latest', JSON.stringify(items), { expirationTtl: 30 * 86400 });
  }
  return { fetched: items.length };
}
