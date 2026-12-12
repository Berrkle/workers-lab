import { getCursor, setCursor } from '../store';
import type { AdvisoryItem, Env, Severity, SourceFetchResult, SourceId } from '../types';
import { extractCveIds, extractCweIds, fetchJson, fetchText, runSource } from './common';

interface GhCommitSummary {
  sha: string;
}

interface GhCommitDetail {
  sha: string;
  commit?: { author?: { date?: string } };
  files?: Array<{
    filename: string;
    status: string;
    raw_url?: string;
  }>;
}

function ghHeaders(env: Env): Record<string, string> {
  const h: Record<string, string> = { accept: 'application/vnd.github+json' };
  if (env.GITHUB_TOKEN) h.authorization = `Bearer ${env.GITHUB_TOKEN}`;
  return h;
}

async function getNewCommitFiles(
  env: Env,
  source: SourceId,
  repo: string,
  fileFilter: (name: string) => boolean,
  maxCommits = 3,
  maxFiles = 15,
): Promise<{ files: Array<{ filename: string; rawUrl: string; date?: string }>; latestSha?: string }> {
  const headers = ghHeaders(env);
  const commits = await fetchJson<GhCommitSummary[]>(
    `https://api.github.com/repos/${repo}/commits?per_page=${maxCommits}`,
    { headers },
  );

  const latestSha = commits[0]?.sha;
  if (!latestSha) return { files: [] };

  const prevSha = await getCursor(env.STATE, source);
  const targetCommits: GhCommitSummary[] = [];
  for (const c of commits) {
    if (c.sha === prevSha) break;
    targetCommits.push(c);
  }

  // On first run (no cursor), inspect only the most recent commit to avoid rate-limit burst
  const toInspect = prevSha ? targetCommits : commits.slice(0, 1);
  const out: Array<{ filename: string; rawUrl: string; date?: string }> = [];
  const seenFiles = new Set<string>();

  for (const c of toInspect) {
    const detail = await fetchJson<GhCommitDetail>(
      `https://api.github.com/repos/${repo}/commits/${c.sha}`,
      { headers },
    );
    const date = detail.commit?.author?.date;
    for (const f of detail.files ?? []) {
      if (f.status === 'removed' || !fileFilter(f.filename) || !f.raw_url) continue;
      if (seenFiles.has(f.filename)) continue;
      seenFiles.add(f.filename);
      out.push({ filename: f.filename, rawUrl: f.raw_url, date });
      if (out.length >= maxFiles) break;
    }
    if (out.length >= maxFiles) break;
  }

  await setCursor(env.STATE, source, latestSha);
  return { files: out, latestSha };
}

interface CveV5Record {
  cveMetadata?: {
    cveId?: string;
    datePublished?: string;
    dateUpdated?: string;
    state?: string;
  };
  containers?: {
    cna?: {
      title?: string;
      descriptions?: Array<{ lang?: string; value?: string }>;
      affected?: Array<{ vendor?: string; product?: string }>;
      problemTypes?: Array<{
        descriptions?: Array<{ cweId?: string; description?: string }>;
      }>;
      metrics?: Array<{
        cvssV4_0?: { baseScore?: number; baseSeverity?: string; vectorString?: string };
        cvssV3_1?: { baseScore?: number; baseSeverity?: string; vectorString?: string };
        cvssV3_0?: { baseScore?: number; baseSeverity?: string; vectorString?: string };
      }>;
      references?: Array<{ url?: string; tags?: string[] }>;
    };
  };
}

export function parseCveV5Json(raw: CveV5Record, fallbackDate?: string): AdvisoryItem | null {
  const cveId = raw.cveMetadata?.cveId;
  if (!cveId || raw.cveMetadata?.state === 'REJECTED') return null;

  const cna = raw.containers?.cna;
  const desc =
    cna?.descriptions?.find((d) => d.lang?.startsWith('en'))?.value ??
    cna?.descriptions?.[0]?.value ??
    '';

  const cwes = (cna?.problemTypes ?? [])
    .flatMap((pt) => pt.descriptions ?? [])
    .flatMap((d) => [d.cweId ?? '', ...extractCweIds(d.description ?? '')])
    .filter((c) => /^CWE-\d+$/i.test(c))
    .map((c) => c.toUpperCase());

  const metric = cna?.metrics?.find((m) => m.cvssV4_0 || m.cvssV3_1 || m.cvssV3_0);
  const cvss = metric?.cvssV4_0 ?? metric?.cvssV3_1 ?? metric?.cvssV3_0;

  const affectedProducts = (cna?.affected ?? [])
    .map((a) => [a.vendor, a.product].filter(Boolean).join(' ').trim())
    .filter(Boolean);

  const references = (cna?.references ?? [])
    .map((r) => r.url)
    .filter((u): u is string => Boolean(u));

  const pocUrls = (cna?.references ?? [])
    .filter((r) => r.url && (r.tags ?? []).some((t) => /exploit|poc/i.test(t)))
    .map((r) => r.url!)
    .filter(Boolean);

  return {
    id: cveId,
    cveId,
    source: 'cvelistV5',
    title: cna?.title || cveId,
    description: desc,
    publishedAt: raw.cveMetadata?.datePublished ?? fallbackDate,
    updatedAt: raw.cveMetadata?.dateUpdated,
    cvssScore: cvss?.baseScore,
    cvssVector: cvss?.vectorString,
    severity: (cvss?.baseSeverity?.toUpperCase() as Severity | undefined) ?? 'UNKNOWN',
    cwes: Array.from(new Set(cwes)),
    affectedProducts: Array.from(new Set(affectedProducts)),
    references,
    pocUrls,
  };
}

export function fetchCveListV5(env: Env): Promise<SourceFetchResult> {
  return runSource('cvelistV5', async () => {
    const { files } = await getNewCommitFiles(
      env,
      'cvelistV5',
      'CVEProject/cvelistV5',
      (name) => /CVE-\d{4}-\d+\.json$/i.test(name),
      3,
      15,
    );

    const parsed = await Promise.all(
      files.map(async (f) => {
        try {
          const json = await fetchJson<CveV5Record>(f.rawUrl);
          return parseCveV5Json(json, f.date);
        } catch {
          return null;
        }
      }),
    );

    return { items: parsed.filter((x): x is AdvisoryItem => x !== null) };
  });
}

export function fetchTrickestCve(env: Env): Promise<SourceFetchResult> {
  return runSource('trickest', async () => {
    const { files } = await getNewCommitFiles(
      env,
      'trickest',
      'trickest/cve',
      (name) => /CVE-\d{4}-\d+\.md$/i.test(name),
      3,
      12,
    );

    const items = await Promise.all(
      files.map(async (f): Promise<AdvisoryItem | null> => {
        try {
          const md = await fetchText(f.rawUrl);
          const cveId = extractCveIds(f.filename)[0] ?? extractCveIds(md)[0];
          if (!cveId) return null;

          const urls = Array.from(
            new Set(md.match(/https?:\/\/[^\s)>\]]+/g) ?? []),
          );
          const pocUrls = urls.filter((u) =>
            /github\.com|exploit-db|packetstorm|nuclei|poc/i.test(u),
          );

          const descMatch = md.match(/###\s*Description\s*\n+([\s\S]*?)(?:\n###|\n##|$)/i);
          const description = (descMatch?.[1] ?? md).replace(/[#*`]/g, '').trim().slice(0, 1200);

          return {
            id: cveId,
            cveId,
            source: 'trickest',
            title: `${cveId} — Trickest PoC / CVE`,
            description,
            publishedAt: f.date,
            cwes: extractCweIds(md),
            affectedProducts: [],
            references: urls.slice(0, 6),
            pocUrls: pocUrls.slice(0, 6),
          };
        } catch {
          return null;
        }
      }),
    );

    return { items: items.filter((x): x is AdvisoryItem => x !== null) };
  });
}

interface NomiSecEntry {
  html_url?: string;
  description?: string;
  stargazers_count?: number;
  created_at?: string;
}

export function fetchNomiSecPoc(env: Env): Promise<SourceFetchResult> {
  return runSource('poc-in-github', async () => {
    const { files } = await getNewCommitFiles(
      env,
      'poc-in-github',
      'nomi-sec/PoC-in-GitHub',
      (name) => /CVE-\d{4}-\d+\.json$/i.test(name),
      3,
      12,
    );

    const items = await Promise.all(
      files.map(async (f): Promise<AdvisoryItem | null> => {
        try {
          const entries = await fetchJson<NomiSecEntry[]>(f.rawUrl);
          const cveId = extractCveIds(f.filename)[0];
          if (!cveId || !Array.isArray(entries) || entries.length === 0) return null;

          const pocUrls = entries
            .map((e) => e.html_url)
            .filter((u): u is string => Boolean(u));
          const desc = entries
            .map((e) => e.description)
            .filter(Boolean)
            .slice(0, 3)
            .join(' | ');

          return {
            id: cveId,
            cveId,
            source: 'poc-in-github',
            title: `${cveId} — GitHub PoC Yayınlandı (${pocUrls.length} repo)`,
            description: desc || `GitHub üzerinde ${cveId} için yeni PoC reposu indekslendi.`,
            publishedAt: entries[0]?.created_at ?? f.date,
            cwes: extractCweIds(desc),
            affectedProducts: [],
            references: pocUrls.slice(0, 6),
            pocUrls: pocUrls.slice(0, 6),
          };
        } catch {
          return null;
        }
      }),
    );

    return { items: items.filter((x): x is AdvisoryItem => x !== null) };
  });
}
