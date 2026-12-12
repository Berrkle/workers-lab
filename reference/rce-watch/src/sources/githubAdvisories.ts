import type { AdvisoryItem, Env, Severity, SourceFetchResult } from '../types';
import { fetchJson, runSource } from './common';

interface GhAdvisory {
  ghsa_id: string;
  cve_id?: string | null;
  html_url: string;
  summary: string;
  description?: string | null;
  severity?: string | null;
  published_at?: string;
  updated_at?: string;
  cvss?: { score?: number | null; vector_string?: string | null } | null;
  cwes?: Array<{ cwe_id: string; name?: string }>;
  vulnerabilities?: Array<{
    package?: { ecosystem?: string; name?: string } | null;
  }>;
  references?: string[];
}

function mapSeverity(s?: string | null): Severity {
  const up = (s ?? '').toUpperCase();
  if (up === 'CRITICAL' || up === 'HIGH' || up === 'MEDIUM' || up === 'LOW') return up;
  return 'UNKNOWN';
}

export function fetchGitHubAdvisories(env: Env): Promise<SourceFetchResult> {
  return runSource('github-advisories', async () => {
    const headers: Record<string, string> = {
      accept: 'application/vnd.github+json',
    };
    if (env.GITHUB_TOKEN) {
      headers.authorization = `Bearer ${env.GITHUB_TOKEN}`;
    }

    const advisories = await fetchJson<GhAdvisory[]>(
      'https://api.github.com/advisories?type=reviewed&per_page=30',
      { headers },
    );

    const items: AdvisoryItem[] = advisories.map((a) => {
      const products = (a.vulnerabilities ?? [])
        .map((v) =>
          v.package?.name
            ? `${v.package.ecosystem ?? 'pkg'}:${v.package.name}`
            : undefined,
        )
        .filter((x): x is string => Boolean(x));

      return {
        id: a.ghsa_id,
        cveId: a.cve_id ?? undefined,
        source: 'github-advisories',
        title: a.summary || a.ghsa_id,
        description: a.description ?? a.summary ?? '',
        publishedAt: a.published_at,
        updatedAt: a.updated_at,
        cvssScore: a.cvss?.score ?? undefined,
        cvssVector: a.cvss?.vector_string ?? undefined,
        severity: mapSeverity(a.severity),
        cwes: (a.cwes ?? []).map((c) => c.cwe_id),
        affectedProducts: Array.from(new Set(products)),
        references: [a.html_url, ...(a.references ?? [])].slice(0, 6),
        pocUrls: [],
      };
    });

    return { items };
  });
}
