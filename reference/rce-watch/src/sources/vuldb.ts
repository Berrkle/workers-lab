import type { AdvisoryItem, Env, SourceFetchResult } from '../types';
import { extractCveIds, extractCweIds, fetchJson, fetchText, parseRssOrAtom, runSource } from './common';

interface VuldbResponse {
  result?: Array<{
    entry?: { id?: string; title?: string; timestamp?: { create?: string } };
    vulnerability?: {
      cvss3?: { meta?: { basescore?: string } };
      cwe?: string;
    };
    source?: { cve?: { id?: string } };
    advisory?: { url?: string };
    exploit?: { url?: string; price?: string };
  }>;
}

export function fetchVuldb(env: Env): Promise<SourceFetchResult> {
  return runSource('vuldb', async () => {
    if (env.VULDB_API_KEY) {
      const limit = env.VULDB_RECENT_LIMIT || '20';
      const body = new URLSearchParams({
        apikey: env.VULDB_API_KEY,
        recent: limit,
        details: '1',
      });

      const data = await fetchJson<VuldbResponse>('https://vuldb.com/?api', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      const items: AdvisoryItem[] = (data.result ?? []).map((r) => {
        const id = r.entry?.id ? `VULDB-${r.entry.id}` : `VULDB-${Date.now()}`;
        const cveId = r.source?.cve?.id?.toUpperCase();
        const scoreStr = r.vulnerability?.cvss3?.meta?.basescore;
        const cvssScore = scoreStr ? Number.parseFloat(scoreStr) : undefined;
        const cwes = r.vulnerability?.cwe ? extractCweIds(r.vulnerability.cwe) : [];
        const pocUrls = r.exploit?.url ? [r.exploit.url] : [];
        const refs = [r.advisory?.url, r.exploit?.url].filter((u): u is string => Boolean(u));

        return {
          id,
          cveId,
          source: 'vuldb',
          title: r.entry?.title || id,
          description: r.entry?.title || '',
          publishedAt: r.entry?.timestamp?.create,
          cvssScore: Number.isNaN(cvssScore) ? undefined : cvssScore,
          cwes,
          affectedProducts: [],
          references: refs,
          pocUrls,
        };
      });

      return { items };
    }

    // Fallback to public VulDB recent RSS when no API key is configured
    const xml = await fetchText('https://vuldb.com/?rss.recent');
    const entries = parseRssOrAtom(xml).slice(0, 20);
    const items: AdvisoryItem[] = entries.map((e) => {
      const cveId = extractCveIds(`${e.title} ${e.description}`)[0];
      return {
        id: cveId ?? `VULDB-${e.guid ?? e.title.slice(0, 40)}`,
        cveId,
        source: 'vuldb',
        title: e.title,
        description: e.description,
        publishedAt: e.pubDate,
        cwes: extractCweIds(e.description),
        affectedProducts: [],
        references: e.link ? [e.link] : [],
        pocUrls: [],
      };
    });

    return { items };
  });
}
