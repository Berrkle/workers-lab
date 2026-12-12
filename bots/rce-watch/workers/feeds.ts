import { isPublicTarget } from '@workers-lab/engine';

export interface Advisory {
  id: string;
  title: string;
  source: string;
  cvss: number;
  url: string;
  publishedAt: string;
}

const CISA_KEV_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
const RCE_RE = /\b(remote\s+code\s+execution|rce|command\s+injection|arbitrary\s+code\s+execution|deserialization)\b/i;

export function isRceAdvisory(text: string): boolean {
  return RCE_RE.test(text);
}

export async function fetchKevAdvisories(limit = 15): Promise<Advisory[]> {
  if (!isPublicTarget(CISA_KEV_URL)) return [];
  const res = await fetch(CISA_KEV_URL, {
    headers: { 'user-agent': 'workers-lab-rce-watch/1.0' },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    vulnerabilities?: {
      cveID?: string;
      vulnerabilityName?: string;
      shortDescription?: string;
      dateAdded?: string;
    }[];
  };
  const items = Array.isArray(data.vulnerabilities) ? data.vulnerabilities : [];
  const out: Advisory[] = [];
  for (const v of items) {
    if (!v.cveID) continue;
    const text = `${v.vulnerabilityName ?? ''} ${v.shortDescription ?? ''}`;
    if (!isRceAdvisory(text)) continue;
    out.push({
      id: v.cveID,
      title: (v.vulnerabilityName || v.shortDescription || v.cveID).slice(0, 180),
      source: 'cisa-kev',
      cvss: 9.8,
      url: `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(v.cveID)}`,
      publishedAt: v.dateAdded ?? '',
    });
    if (out.length >= limit) break;
  }
  return out;
}
