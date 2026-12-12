import type { AdvisoryItem, Env, SourceFetchResult } from '../types';
import { extractCveIds, fetchJson, runSource } from './common';

interface GreyNoiseGnqlResponse {
  data?: Array<{
    ip?: string;
    classification?: string;
    first_seen?: string;
    last_seen?: string;
    cve?: string[];
    tags?: string[];
    metadata?: { country?: string; organization?: string };
  }>;
}

export function fetchGreyNoise(env: Env): Promise<SourceFetchResult> {
  return runSource('greynoise', async () => {
    if (!env.GREYNOISE_API_KEY) {
      return {
        items: [],
        skippedReason: 'GREYNOISE_API_KEY tanımlı değil (opsiyonel)',
      };
    }

    const query = encodeURIComponent('cve:* classification:malicious last_seen:1d');
    const res = await fetchJson<GreyNoiseGnqlResponse>(
      `https://api.greynoise.io/v2/experimental/gnql?query=${query}&size=50`,
      {
        headers: { key: env.GREYNOISE_API_KEY },
      },
    );

    const byCve = new Map<string, { count: number; tags: Set<string>; lastSeen?: string }>();
    for (const row of res.data ?? []) {
      const cves = row.cve ?? extractCveIds((row.tags ?? []).join(' '));
      for (const rawCve of cves) {
        const cve = rawCve.toUpperCase();
        const cur = byCve.get(cve) ?? { count: 0, tags: new Set<string>(), lastSeen: row.last_seen };
        cur.count += 1;
        for (const t of row.tags ?? []) cur.tags.add(t);
        byCve.set(cve, cur);
      }
    }

    const items: AdvisoryItem[] = Array.from(byCve.entries()).map(([cveId, info]) => ({
      id: `GN-${cveId}`,
      cveId,
      source: 'greynoise',
      title: `${cveId} — GreyNoise Canlı Tarama / İstismar Trafiği (${info.count} IP)`,
      description: `GreyNoise sensörlerinde son 24 saatte ${info.count} farklı zararlı IP tarafından taranıyor/istismar ediliyor. Etiketler: ${Array.from(info.tags).slice(0, 8).join(', ')}`,
      publishedAt: info.lastSeen,
      severity: 'CRITICAL',
      cwes: [],
      affectedProducts: [],
      references: [`https://viz.greynoise.io/query?gnql=${encodeURIComponent(`cve:${cveId}`)}`],
      pocUrls: [],
      activelyExploited: true,
    }));

    return { items };
  });
}
