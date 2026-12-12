import type { AdvisoryItem, Env, Severity, SourceFetchResult } from '../types';
import { extractCveIds, extractCweIds, fetchJson, fetchText, parseRssOrAtom, runSource } from './common';

interface CvemonEntry {
  cve?: string;
  cve_id?: string;
  id?: string;
  description?: string;
  summary?: string;
  cvss?: number;
  cvss_score?: number;
  published?: string;
  references?: string[];
}

export function fetchCvemon(): Promise<SourceFetchResult> {
  return runSource('cvemon', async () => {
    // Intruder cvemon public feed / API
    const data = await fetchJson<CvemonEntry[] | { results?: CvemonEntry[]; data?: CvemonEntry[] }>(
      'https://cvemon.intruder.io/api/v1/cves?limit=25',
      {},
      6000,
    );

    const list = Array.isArray(data) ? data : data.results ?? data.data ?? [];
    const items: AdvisoryItem[] = list
      .map((e): AdvisoryItem | null => {
        const cveId = (e.cve ?? e.cve_id ?? e.id ?? '').toUpperCase();
        if (!/^CVE-\d{4}-\d+$/.test(cveId)) return null;
        return {
          id: cveId,
          cveId,
          source: 'cvemon',
          title: `${cveId} — Intruder cvemon Trending`,
          description: e.description ?? e.summary ?? '',
          publishedAt: e.published,
          cvssScore: e.cvss ?? e.cvss_score,
          cwes: extractCweIds(e.description ?? ''),
          affectedProducts: [],
          references: [
            `https://cvemon.intruder.io/cve/${cveId}`,
            ...(e.references ?? []),
          ].slice(0, 5),
          pocUrls: [],
          activelyExploited: true,
        };
      })
      .filter((x): x is AdvisoryItem => x !== null);

    return { items };
  });
}

export function fetchSocradar(): Promise<SourceFetchResult> {
  return runSource('socradar', async () => {
    const xml = await fetchText('https://socradar.io/feed/', {}, 6000);
    const entries = parseRssOrAtom(xml).slice(0, 15);
    const items: AdvisoryItem[] = entries
      .filter((e) => /cve-|rce|exploit|zero-?day|android|ios|windows|macos/i.test(`${e.title} ${e.description}`))
      .map((e) => {
        const cveId = extractCveIds(`${e.title} ${e.description}`)[0];
        return {
          id: cveId ?? `SOCRADAR-${e.guid ?? e.title.slice(0, 40)}`,
          cveId,
          source: 'socradar',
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

interface OpenCveItem {
  id?: string;
  cve_id?: string;
  summary?: string;
  description?: string;
  cvss?: { v3?: number; v4?: number };
  created_at?: string;
  updated_at?: string;
}

export function fetchOpenCve(env: Env): Promise<SourceFetchResult> {
  return runSource('opencve', async () => {
    if (!env.OPENCVE_URL) {
      return {
        items: [],
        skippedReason: 'OPENCVE_URL tanımlı değil (/webhooks/opencve ile push olarak da kullanılabilir)',
      };
    }

    const baseUrl = env.OPENCVE_URL.replace(/\/+$/, '');
    const headers: Record<string, string> = {};
    if (env.OPENCVE_AUTH) {
      headers.authorization = env.OPENCVE_AUTH.includes(':')
        ? `Basic ${btoa(env.OPENCVE_AUTH)}`
        : `Bearer ${env.OPENCVE_AUTH}`;
    }

    const data = await fetchJson<OpenCveItem[] | { results?: OpenCveItem[] }>(
      `${baseUrl}/api/cve?page=1`,
      { headers },
    );
    const list = Array.isArray(data) ? data : data.results ?? [];

    const items: AdvisoryItem[] = list.slice(0, 25).map((c) => {
      const cveId = (c.cve_id ?? c.id ?? '').toUpperCase();
      const score = c.cvss?.v4 ?? c.cvss?.v3;
      const severity: Severity =
        typeof score === 'number' && score >= 9
          ? 'CRITICAL'
          : typeof score === 'number' && score >= 7
            ? 'HIGH'
            : 'UNKNOWN';

      return {
        id: cveId || `OPENCVE-${Date.now()}`,
        cveId: /^CVE-\d{4}-\d+$/.test(cveId) ? cveId : undefined,
        source: 'opencve',
        title: cveId || 'OpenCVE Alert',
        description: c.summary ?? c.description ?? '',
        publishedAt: c.created_at ?? c.updated_at,
        cvssScore: score,
        severity,
        cwes: extractCweIds(c.summary ?? c.description ?? ''),
        affectedProducts: [],
        references: cveId ? [`${baseUrl}/cve/${cveId}`] : [],
        pocUrls: [],
      };
    });

    return { items };
  });
}
