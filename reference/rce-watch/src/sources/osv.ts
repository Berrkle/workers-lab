import { getCursor, setCursor } from '../store';
import type { AdvisoryItem, Env, Severity, SourceFetchResult } from '../types';
import { extractCveIds, fetchJson, runSource, USER_AGENT } from './common';

interface OsvVuln {
  id: string;
  aliases?: string[];
  summary?: string;
  details?: string;
  published?: string;
  modified?: string;
  severity?: Array<{ type?: string; score?: string }>;
  affected?: Array<{ package?: { ecosystem?: string; name?: string } }>;
  references?: Array<{ type?: string; url?: string }>;
  database_specific?: { cwe_ids?: string[]; severity?: string };
}

const OSV_ECOSYSTEMS = ['Android', 'npm', 'PyPI', 'Go', 'Maven'];

async function fetchLatestOsvIds(ecosystem: string, limit = 8): Promise<string[]> {
  const url = `https://osv-vulnerabilities.storage.googleapis.com/${encodeURIComponent(ecosystem)}/modified_id.csv`;
  // Request only the last 16 KB so we never download multi-MB CSVs on Workers
  const res = await fetch(url, {
    headers: { 'user-agent': USER_AGENT, range: 'bytes=-16384' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok && res.status !== 206) {
    throw new Error(`OSV ${ecosystem} HTTP ${res.status}`);
  }
  const text = await res.text();
  const lines = text
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.includes(','));

  // Sort by timestamp desc if possible, take newest `limit`
  const parsed = lines
    .map((line) => {
      const [ts, id] = line.split(',');
      return { ts: ts ?? '', id: (id ?? '').trim() };
    })
    .filter((x) => x.id.length > 0)
    .sort((a, b) => b.ts.localeCompare(a.ts));

  return parsed.slice(0, limit).map((x) => x.id);
}

export function fetchOsv(env: Env): Promise<SourceFetchResult> {
  return runSource('osv', async () => {
    const idLists = await Promise.all(
      OSV_ECOSYSTEMS.map((eco) => fetchLatestOsvIds(eco, 5).catch(() => [])),
    );
    const candidateIds = Array.from(new Set(idLists.flat())).slice(0, 20);
    if (candidateIds.length === 0) return { items: [] };

    const lastCursor = await getCursor(env.STATE, 'osv');
    const seenSet = new Set(lastCursor ? lastCursor.split(',') : []);
    const freshIds = candidateIds.filter((id) => !seenSet.has(id)).slice(0, 12);

    await setCursor(env.STATE, 'osv', candidateIds.join(','));
    if (freshIds.length === 0) return { items: [] };

    const vulns = await Promise.all(
      freshIds.map((id) =>
        fetchJson<OsvVuln>(`https://api.osv.dev/v1/vulns/${encodeURIComponent(id)}`).catch(
          () => null,
        ),
      ),
    );

    const items: AdvisoryItem[] = [];
    for (const v of vulns) {
      if (!v) continue;
      const cveId =
        v.aliases?.find((a) => /^CVE-\d{4}-\d+$/i.test(a))?.toUpperCase() ??
        extractCveIds(`${v.summary ?? ''} ${v.details ?? ''}`)[0];

      const products = (v.affected ?? [])
        .map((a) =>
          a.package?.name
            ? `${a.package.ecosystem ?? 'pkg'}:${a.package.name}`
            : a.package?.ecosystem,
        )
        .filter((x): x is string => Boolean(x));

      const refs = (v.references ?? [])
        .map((r) => r.url)
        .filter((u): u is string => Boolean(u));

      const rawSev = v.database_specific?.severity?.toUpperCase();
      const severity: Severity =
        rawSev === 'CRITICAL' || rawSev === 'HIGH' || rawSev === 'MEDIUM' || rawSev === 'LOW'
          ? rawSev
          : 'UNKNOWN';

      items.push({
        id: v.id,
        cveId,
        source: 'osv',
        title: v.summary || v.id,
        description: v.details || v.summary || '',
        publishedAt: v.published ?? v.modified,
        severity,
        cwes: v.database_specific?.cwe_ids ?? [],
        affectedProducts: Array.from(new Set(products)),
        references: refs.slice(0, 6),
        pocUrls: [],
      });
    }

    return { items };
  });
}
