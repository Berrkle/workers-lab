import type { AdvisoryItem, Env, SourceFetchResult } from '../types';
import { extractCveIds, extractCweIds, fetchJson, runSource } from './common';

interface VulnersSearchResponse {
  result?: string;
  data?: {
    search?: Array<{
      _source?: {
        id?: string;
        title?: string;
        description?: string;
        published?: string;
        cvss?: { score?: number; vector?: string };
        cvss3?: { cvssV3?: { baseScore?: number; vectorString?: string } };
        cvelist?: string[];
        cwe?: string[];
        href?: string;
      };
    }>;
  };
}

export function fetchVulners(env: Env): Promise<SourceFetchResult> {
  return runSource('vulners', async () => {
    const query =
      '(type:cve OR type:githubexploit OR type:exploitdb) AND ("remote code execution" OR "arbitrary code execution" OR android OR ios OR windows OR macos) AND last 3 days';

    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (env.VULNERS_API_KEY) {
      headers['X-Api-Key'] = env.VULNERS_API_KEY;
    }

    const res = await fetchJson<VulnersSearchResponse>(
      'https://vulners.com/api/v3/search/lucene/',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query,
          size: 25,
          sort: 'published',
          order: 'desc',
        }),
      },
    );

    const hits = res.data?.search ?? [];
    const items: AdvisoryItem[] = hits
      .map((h) => h._source)
      .filter((s): s is NonNullable<typeof s> => Boolean(s?.id))
      .map((s) => {
        const cveId =
          s.cvelist?.[0]?.toUpperCase() ??
          extractCveIds(`${s.id ?? ''} ${s.title ?? ''} ${s.description ?? ''}`)[0];
        const score = s.cvss3?.cvssV3?.baseScore ?? s.cvss?.score;
        const vector = s.cvss3?.cvssV3?.vectorString ?? s.cvss?.vector;
        const cwes = (s.cwe ?? []).flatMap((c) => extractCweIds(c));
        const isExploit = /exploit|githubexploit|packetstorm/i.test(s.id ?? '');

        return {
          id: s.id!,
          cveId,
          source: 'vulners',
          title: s.title || s.id!,
          description: s.description || s.title || '',
          publishedAt: s.published,
          cvssScore: score,
          cvssVector: vector,
          cwes,
          affectedProducts: [],
          references: s.href ? [s.href] : [],
          pocUrls: isExploit && s.href ? [s.href] : [],
        };
      });

    return { items };
  });
}
