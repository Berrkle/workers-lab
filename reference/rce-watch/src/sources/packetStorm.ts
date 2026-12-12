import type { AdvisoryItem, SourceFetchResult } from '../types';
import { extractCveIds, fetchText, parseRssOrAtom, runSource } from './common';

const PACKET_STORM_FEEDS = [
  'https://rss.packetstormsecurity.com/files/tags/exploit/',
  'https://rss.packetstormsecurity.com/files/tags/rce/',
];

export function fetchPacketStorm(): Promise<SourceFetchResult> {
  return runSource('packetstorm', async () => {
    const results = await Promise.allSettled(
      PACKET_STORM_FEEDS.map((url) => fetchText(url, {}, 8000)),
    );

    const items: AdvisoryItem[] = [];
    const seen = new Set<string>();

    for (const r of results) {
      if (r.status !== 'fulfilled') continue;
      for (const entry of parseRssOrAtom(r.value).slice(0, 20)) {
        const key = entry.guid || entry.link || entry.title;
        if (seen.has(key)) continue;
        seen.add(key);

        const cveId = extractCveIds(`${entry.title} ${entry.description}`)[0];
        const isExploit = /exploit|poc|metasploit|rce|shell/i.test(
          `${entry.title} ${entry.description}`,
        );

        items.push({
          id: cveId ?? `PS-${entry.guid?.split('/').pop() ?? entry.title.slice(0, 40)}`,
          cveId,
          source: 'packetstorm',
          title: entry.title,
          description: entry.description,
          publishedAt: entry.pubDate,
          cwes: [],
          affectedProducts: [],
          references: entry.link ? [entry.link] : [],
          pocUrls: isExploit && entry.link ? [entry.link] : [],
        });
      }
    }

    if (items.length === 0 && results.every((r) => r.status === 'rejected')) {
      throw new Error('Packet Storm RSS feeds unreachable');
    }

    return { items };
  });
}
