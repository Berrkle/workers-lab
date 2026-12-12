export type Platform = 'android' | 'ios' | 'windows' | 'macos';

export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';

export type SourceId =
  | 'cvelistV5'
  | 'trickest'
  | 'poc-in-github'
  | 'greynoise'
  | 'vulners'
  | 'cvemon'
  | 'socradar'
  | 'packetstorm'
  | 'opencve'
  | 'cisa-kev'
  | 'github-advisories'
  | 'osv'
  | 'vuldb';

export interface Env {
  STATE: KVNamespace;

  // Required secrets & destination
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_CHAT_ID: string;
  TELEGRAM_THREAD_ID?: string;

  // Optional API keys / auth
  GITHUB_TOKEN?: string;
  VULDB_API_KEY?: string;
  VULNERS_API_KEY?: string;
  GREYNOISE_API_KEY?: string;
  OPENCVE_URL?: string;
  OPENCVE_AUTH?: string;
  ADMIN_TOKEN?: string;
  WEBHOOK_SECRET?: string;

  // Tuning vars
  MIN_CRITICAL_CVSS?: string;
  MAX_ALERTS_PER_RUN?: string;
  NOTIFY_ON_POC_UPGRADE?: string;
  VULDB_RECENT_LIMIT?: string;
}

export interface AdvisoryItem {
  /** Primary identifier (e.g. CVE-2026-12345, GHSA-..., PACKETSTORM-...) */
  id: string;
  /** Canonical CVE ID if known (used for cross-source deduplication) */
  cveId?: string;
  source: SourceId;
  title: string;
  description: string;
  publishedAt?: string;
  updatedAt?: string;
  cvssScore?: number;
  cvssVector?: string;
  severity?: Severity;
  cwes: string[];
  affectedProducts: string[];
  references: string[];
  pocUrls: string[];
  isKev?: boolean;
  activelyExploited?: boolean;
  preAuth?: boolean;
  zeroDay?: boolean;
  /** Extra metadata for Telegram message (e.g. GreyNoise IP count, Vulners score) */
  extra?: Record<string, string | number | boolean>;
}

export interface MatchResult {
  shouldNotify: boolean;
  platforms: Platform[];
  isRce: boolean;
  isVeryCritical: boolean;
  computedSeverity: Severity;
  reasons: string[];
}

export interface SourceFetchResult {
  source: SourceId;
  ok: boolean;
  items: AdvisoryItem[];
  skippedReason?: string;
  error?: string;
  durationMs: number;
}

export interface RunSummary {
  startedAt: string;
  durationMs: number;
  totalFetched: number;
  matched: number;
  notified: number;
  upgraded: number;
  deduped: number;
  sources: Array<{
    source: SourceId;
    ok: boolean;
    count: number;
    skippedReason?: string;
    error?: string;
    durationMs: number;
  }>;
}
