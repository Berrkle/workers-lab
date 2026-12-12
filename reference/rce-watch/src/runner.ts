import { evaluateItem } from './classifier';
import { fetchCisaKev } from './sources/cisaKev';
import { fetchGitHubAdvisories } from './sources/githubAdvisories';
import { fetchCveListV5, fetchNomiSecPoc, fetchTrickestCve } from './sources/githubRepos';
import { fetchGreyNoise } from './sources/greynoise';
import { fetchCvemon, fetchOpenCve, fetchSocradar } from './sources/intelFeeds';
import { fetchOsv } from './sources/osv';
import { fetchPacketStorm } from './sources/packetStorm';
import { fetchVuldb } from './sources/vuldb';
import { fetchVulners } from './sources/vulners';
import { checkAndMarkSeen, saveLastRun } from './store';
import { formatTelegramAlert, sendTelegramMessage } from './telegram';
import type { AdvisoryItem, Env, RunSummary } from './types';

function mergeDuplicateItems(items: AdvisoryItem[]): AdvisoryItem[] {
  const byKey = new Map<string, AdvisoryItem>();

  for (const item of items) {
    const key = (item.cveId || `${item.source}:${item.id}`).toUpperCase();
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, { ...item });
      continue;
    }

    // Enrich existing item with data from additional sources in the same batch
    existing.cwes = Array.from(new Set([...existing.cwes, ...item.cwes]));
    existing.affectedProducts = Array.from(
      new Set([...existing.affectedProducts, ...item.affectedProducts]),
    );
    existing.references = Array.from(new Set([...existing.references, ...item.references]));
    existing.pocUrls = Array.from(new Set([...existing.pocUrls, ...item.pocUrls]));
    existing.isKev = Boolean(existing.isKev || item.isKev);
    existing.activelyExploited = Boolean(existing.activelyExploited || item.activelyExploited);
    if (typeof item.cvssScore === 'number' && (existing.cvssScore ?? 0) < item.cvssScore) {
      existing.cvssScore = item.cvssScore;
    }
    if (item.description.length > existing.description.length) {
      existing.description = item.description;
    }
  }

  return Array.from(byKey.values());
}

export async function processAdvisories(
  env: Env,
  rawItems: AdvisoryItem[],
): Promise<{ matched: number; notified: number; upgraded: number; deduped: number }> {
  const minCriticalCvss = Number.parseFloat(env.MIN_CRITICAL_CVSS || '9.0') || 9.0;
  const maxAlerts = Number.parseInt(env.MAX_ALERTS_PER_RUN || '15', 10) || 15;
  const notifyOnPocUpgrade = (env.NOTIFY_ON_POC_UPGRADE ?? 'true').toLowerCase() !== 'false';

  const items = mergeDuplicateItems(rawItems);
  let matched = 0;
  let notified = 0;
  let upgraded = 0;
  let deduped = 0;

  for (const item of items) {
    const evaluation = evaluateItem(item, minCriticalCvss);
    if (!evaluation.shouldNotify) continue;
    matched++;

    if (notified >= maxAlerts) {
      // Stop sending for this run to respect Telegram rate limits; remaining items will be caught next run if still fresh
      continue;
    }

    const seen = await checkAndMarkSeen(env.STATE, item, notifyOnPocUpgrade);
    if (seen.status === 'seen') {
      deduped++;
      continue;
    }

    const isUpgrade = seen.status === 'upgrade';
    const message = formatTelegramAlert(item, evaluation, isUpgrade);
    const sent = await sendTelegramMessage(
      env.TELEGRAM_BOT_TOKEN,
      env.TELEGRAM_CHAT_ID,
      message,
      env.TELEGRAM_THREAD_ID,
    );

    if (sent.ok) {
      notified++;
      if (isUpgrade) upgraded++;
    } else {
      console.error(`Telegram send failed for ${item.id}: ${sent.error}`);
    }
  }

  return { matched, notified, upgraded, deduped };
}

export async function runAllSources(env: Env): Promise<RunSummary> {
  const startedAt = new Date().toISOString();
  const startMs = Date.now();

  const results = await Promise.all([
    fetchCisaKev(),
    fetchGitHubAdvisories(env),
    fetchCveListV5(env),
    fetchTrickestCve(env),
    fetchNomiSecPoc(env),
    fetchOsv(env),
    fetchPacketStorm(),
    fetchVulners(env),
    fetchVuldb(env),
    fetchGreyNoise(env),
    fetchCvemon(),
    fetchSocradar(),
    fetchOpenCve(env),
  ]);

  const allItems = results.flatMap((r) => r.items);
  const stats = await processAdvisories(env, allItems);

  const summary: RunSummary = {
    startedAt,
    durationMs: Date.now() - startMs,
    totalFetched: allItems.length,
    ...stats,
    sources: results.map((r) => ({
      source: r.source,
      ok: r.ok,
      count: r.items.length,
      skippedReason: r.skippedReason,
      error: r.error,
      durationMs: r.durationMs,
    })),
  };

  await saveLastRun(env.STATE, summary);
  return summary;
}
