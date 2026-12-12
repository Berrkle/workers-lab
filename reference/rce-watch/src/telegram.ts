import type { AdvisoryItem, MatchResult, Platform, SourceId } from './types';

const SOURCE_LABELS: Record<SourceId, string> = {
  cvelistV5: 'CVEProject cvelistV5',
  trickest: 'Trickest CVE (PoC)',
  'poc-in-github': 'Nomi-sec PoC-in-GitHub',
  greynoise: 'GreyNoise Live Intel',
  vulners: 'Vulners API',
  cvemon: 'Intruder cvemon',
  socradar: 'SOCRadar Labs',
  packetstorm: 'Packet Storm Security',
  opencve: 'OpenCVE',
  'cisa-kev': 'CISA KEV (Aktif İstismar)',
  'github-advisories': 'GitHub Advisory DB',
  osv: 'OSV.dev',
  vuldb: 'VulDB',
};

const PLATFORM_BADGES: Record<Platform, string> = {
  android: '🤖 Android',
  ios: '📱 iOS',
  windows: '🪟 Windows',
  macos: '💻 macOS',
};

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function truncate(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

export function formatTelegramAlert(
  item: AdvisoryItem,
  match: MatchResult,
  isUpgrade = false,
): string {
  const headerIcon = item.isKev || item.activelyExploited
    ? '🚨🔥'
    : match.isVeryCritical
      ? '🚨'
      : '⚠️';

  const upgradeTag = isUpgrade ? ' [GÜNCELLEME: YENİ PoC / KEV]' : '';
  const typeTag = match.isRce ? 'RCE ZAFİYETİ' : 'KRİTİK PLATFORM ZAFİYETİ';
  const idLabel = item.cveId && item.cveId !== item.id
    ? `${item.cveId} (${item.id})`
    : item.id;

  const lines: string[] = [];
  lines.push(`${headerIcon} <b>${escapeHtml(typeTag)}${escapeHtml(upgradeTag)}</b>`);
  lines.push(`🆔 <b>${escapeHtml(idLabel)}</b>`);

  if (match.platforms.length > 0) {
    lines.push(
      `🎯 <b>Platform:</b> ${match.platforms.map((p) => PLATFORM_BADGES[p]).join(' | ')}`,
    );
  } else {
    lines.push('🎯 <b>Platform:</b> Genel / Çok Kritik RCE');
  }

  const scoreStr =
    typeof item.cvssScore === 'number'
      ? `${item.cvssScore.toFixed(1)} (${match.computedSeverity})`
      : match.computedSeverity;
  lines.push(`📊 <b>Kritiklik:</b> ${escapeHtml(scoreStr)}`);

  if (item.cwes.length > 0) {
    lines.push(`🧬 <b>CWE:</b> ${escapeHtml(item.cwes.slice(0, 5).join(', '))}`);
  }

  lines.push(`📡 <b>Kaynak:</b> ${escapeHtml(SOURCE_LABELS[item.source] ?? item.source)}`);

  if (item.publishedAt) {
    lines.push(`🕒 <b>Tarih:</b> ${escapeHtml(item.publishedAt)}`);
  }

  if (item.affectedProducts.length > 0) {
    const prods = item.affectedProducts.slice(0, 6).map(escapeHtml).join(', ');
    lines.push(`📦 <b>Etkilenen:</b> ${prods}`);
  }

  if (match.reasons.length > 0) {
    lines.push(`🏷️ <b>Sinyaller:</b> ${escapeHtml(match.reasons.join(' • '))}`);
  }

  lines.push('');
  if (item.title && item.title !== item.id) {
    lines.push(`<b>${escapeHtml(truncate(item.title, 220))}</b>`);
  }
  if (item.description) {
    lines.push(escapeHtml(truncate(item.description, 900)));
  }

  if (item.pocUrls.length > 0) {
    lines.push('');
    lines.push('💣 <b>PoC / Exploit Linkleri:</b>');
    for (const url of item.pocUrls.slice(0, 5)) {
      lines.push(`• ${escapeHtml(url)}`);
    }
  }

  const refs = item.references.filter((r) => !item.pocUrls.includes(r)).slice(0, 4);
  if (refs.length > 0) {
    lines.push('');
    lines.push('🔗 <b>Referanslar:</b>');
    for (const url of refs) {
      lines.push(`• ${escapeHtml(url)}`);
    }
  }

  if (item.cveId) {
    lines.push('');
    lines.push(
      `🌐 <a href="https://www.cve.org/CVERecord?id=${encodeURIComponent(item.cveId)}">CVE.org</a> | <a href="https://nvd.nist.gov/vuln/detail/${encodeURIComponent(item.cveId)}">NVD</a> | <a href="https://github.com/search?q=${encodeURIComponent(item.cveId)}&type=repositories">GitHub PoC Ara</a>`,
    );
  }

  const msg = lines.join('\n');
  return msg.length <= 4096 ? msg : `${msg.slice(0, 4090)}\n…`;
}

export async function sendTelegramMessage(
  botToken: string,
  chatId: string,
  htmlText: string,
  messageThreadId?: string | number,
): Promise<{ ok: boolean; error?: string }> {
  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const threadNum =
    typeof messageThreadId === 'number'
      ? messageThreadId
      : messageThreadId
        ? Number.parseInt(messageThreadId, 10)
        : undefined;

  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text: htmlText,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
  };
  if (typeof threadNum === 'number' && Number.isFinite(threadNum) && threadNum > 0) {
    payload.message_thread_id = threadNum;
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });

    if (res.ok) {
      return { ok: true };
    }

    const bodyText = await res.text().catch(() => '');
    if (res.status === 429 && attempt === 0) {
      let retryAfter = 2;
      try {
        const parsed = JSON.parse(bodyText) as { parameters?: { retry_after?: number } };
        retryAfter = Math.min(Math.max(parsed.parameters?.retry_after ?? 2, 1), 10);
      } catch {
        // default 2s
      }
      await new Promise((r) => setTimeout(r, retryAfter * 1000));
      continue;
    }

    return { ok: false, error: `Telegram HTTP ${res.status}: ${bodyText.slice(0, 200)}` };
  }

  return { ok: false, error: 'Telegram sendMessage failed after retry' };
}
