import type { AdvisoryItem, SourceFetchResult } from '../types';
import { extractCweIds, fetchJson, runSource } from './common';

const CISA_KEV_URL =
  'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';

interface CisaKevResponse {
  vulnerabilities?: Array<{
    cveID: string;
    vendorProject?: string;
    product?: string;
    vulnerabilityName?: string;
    dateAdded?: string;
    shortDescription?: string;
    requiredAction?: string;
    cwes?: string[];
  }>;
}

export function fetchCisaKev(): Promise<SourceFetchResult> {
  return runSource('cisa-kev', async () => {
    const data = await fetchJson<CisaKevResponse>(CISA_KEV_URL, {}, 10000);
    const vulns = data.vulnerabilities ?? [];

    // Sort newest first by dateAdded and inspect the most recent 30
    const recent = [...vulns]
      .sort((a, b) => (b.dateAdded ?? '').localeCompare(a.dateAdded ?? ''))
      .slice(0, 30);

    const items: AdvisoryItem[] = recent.map((v) => {
      const product = [v.vendorProject, v.product].filter(Boolean).join(' ');
      const cwes = (v.cwes ?? []).flatMap((c) => extractCweIds(c));
      return {
        id: v.cveID,
        cveId: v.cveID,
        source: 'cisa-kev',
        title: v.vulnerabilityName || `${v.cveID} (${product})`,
        description: [v.shortDescription, v.requiredAction ? `Aksiyon: ${v.requiredAction}` : '']
          .filter(Boolean)
          .join(' '),
        publishedAt: v.dateAdded,
        severity: 'CRITICAL',
        cwes,
        affectedProducts: product ? [product] : [],
        references: [`https://www.cisa.gov/known-exploited-vulnerabilities-catalog`],
        pocUrls: [],
        isKev: true,
        activelyExploited: true,
      };
    });

    return { items };
  });
}
