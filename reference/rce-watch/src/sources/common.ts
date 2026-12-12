import type { SourceFetchResult, SourceId } from '../types';

export const USER_AGENT = 'rce-watch-cloudflare-worker/1.0';

export function extractCveIds(text: string): string[] {
  const matches = text.match(/CVE-\d{4}-\d{4,7}/gi) ?? [];
  return Array.from(new Set(matches.map((m) => m.toUpperCase())));
}

export function extractCweIds(text: string): string[] {
  const matches = text.match(/CWE-\d{1,5}/gi) ?? [];
  return Array.from(new Set(matches.map((m) => m.toUpperCase())));
}

export async function fetchJson<T>(
  url: string,
  init: RequestInit = {},
  timeoutMs = 8000,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('user-agent')) headers.set('user-agent', USER_AGENT);
  if (!headers.has('accept')) headers.set('accept', 'application/json');

  const res = await fetch(url, {
    ...init,
    headers,
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} from ${url}: ${body.slice(0, 150)}`);
  }

  return (await res.json()) as T;
}

export async function fetchText(
  url: string,
  init: RequestInit = {},
  timeoutMs = 8000,
): Promise<string> {
  const headers = new Headers(init.headers);
  if (!headers.has('user-agent')) headers.set('user-agent', USER_AGENT);

  const res = await fetch(url, {
    ...init,
    headers,
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url}`);
  }

  return res.text();
}

export interface RssEntry {
  title: string;
  link: string;
  description: string;
  pubDate?: string;
  guid?: string;
}

function decodeXmlEntities(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tagValue(block: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  return m?.[1] ? decodeXmlEntities(m[1]) : '';
}

export function parseRssOrAtom(xml: string): RssEntry[] {
  const entries: RssEntry[] = [];
  const itemMatches = xml.match(/<(?:item|entry)(?:\s[^>]*)?>[\s\S]*?<\/(?:item|entry)>/gi) ?? [];

  for (const block of itemMatches) {
    const title = tagValue(block, 'title');
    let link = tagValue(block, 'link');
    if (!link) {
      const atomLink = block.match(/<link[^>]+href=["']([^"']+)["']/i);
      if (atomLink?.[1]) link = atomLink[1];
    }
    const description =
      tagValue(block, 'description') ||
      tagValue(block, 'summary') ||
      tagValue(block, 'content');
    const pubDate =
      tagValue(block, 'pubDate') ||
      tagValue(block, 'published') ||
      tagValue(block, 'updated');
    const guid = tagValue(block, 'guid') || tagValue(block, 'id') || link;

    if (title || link) {
      entries.push({ title, link, description, pubDate: pubDate || undefined, guid });
    }
  }

  return entries;
}

export async function runSource(
  source: SourceId,
  fn: () => Promise<{ items: SourceFetchResult['items']; skippedReason?: string }>,
): Promise<SourceFetchResult> {
  const start = Date.now();
  try {
    const { items, skippedReason } = await fn();
    return {
      source,
      ok: true,
      items,
      skippedReason,
      durationMs: Date.now() - start,
    };
  } catch (err) {
    return {
      source,
      ok: false,
      items: [],
      error: err instanceof Error ? err.message : String(err),
      durationMs: Date.now() - start,
    };
  }
}
