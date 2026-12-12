import type { AdvisoryItem, MatchResult, Platform, Severity } from './types';

const RCE_CWES = new Set([
  'CWE-94',  // Improper Control of Generation of Code ('Code Injection')
  'CWE-95',  // Improper Neutralization of Directives in Dynamically Evaluated Code ('Eval Injection')
  'CWE-96',  // Improper Neutralization of Directives in Statically Saved Code
  'CWE-77',  // Improper Neutralization of Special Elements used in a Command ('Command Injection')
  'CWE-78',  // Improper Neutralization of Special Elements used in an OS Command ('OS Command Injection')
  'CWE-502', // Deserialization of Untrusted Data
  'CWE-434', // Unrestricted Upload of File with Dangerous Type
  'CWE-917', // Improper Neutralization of Special Elements used in an Expression Language Statement
  'CWE-470', // Use of Externally-Controlled Input to Select Classes or Code ('Unsafe Reflection')
  'CWE-913', // Improper Control of Dynamically-Managed Code Resources
]);

const RCE_REGEXES: RegExp[] = [
  /\bremote\s+code\s+execution\b/i,
  /\barbitrary\s+code\s+execution\b/i,
  /\bexecute\s+arbitrary\s+(?:code|commands?)\b/i,
  /\bexecution\s+of\s+arbitrary\s+(?:code|commands?)\b/i,
  /\bos\s+command\s+injection\b/i,
  /\bcommand\s+injection\b/i,
  /\b(?:pre-?auth(?:entication)?|unauthenticated)\s+rce\b/i,
  /\brce\b/i,
  /\bunsafe\s+deserialization\b/i,
  /\bdeserialization\s+(?:vulnerability|flaw|bug).*(?:code|command)\s+execution\b/i,
  /\barbitrary\s+file\s+upload.*(?:code\s+execution|rce|webshell)\b/i,
];

const PRE_AUTH_REGEX = /\b(pre-?auth(?:entication)?|unauthenticated|without\s+authentication|no\s+authentication\s+required)\b/i;
const ZERO_DAY_REGEX = /\b(zero-?day|0-?day|in\s+the\s+wild|actively\s+exploited|active\s+exploitation)\b/i;

const PLATFORM_PATTERNS: Record<Platform, RegExp[]> = {
  android: [
    /\bandroid\b/i,
    /\baosp\b/i,
    /\bgoogle\s+pixel\b/i,
    /\bwear\s+os\b/i,
    /\bandroid\s+(?:tv|automotive|kernel|runtime|framework|media|system)\b/i,
  ],
  ios: [
    /\bios\b/i,
    /\bipados\b/i,
    /\biphone\b/i,
    /\bipad\b/i,
    /\bwatchos\b/i,
    /\btvos\b/i,
    /\bvisionos\b/i,
    /\bapple\s+webkit\b/i,
  ],
  windows: [
    /\bmicrosoft\s+windows\b/i,
    /\bwindows\s+(?:10|11|7|8|8\.1|server|xp|vista|nt|kernel|defender|rdp|smb|iis|exchange|sharepoint|active\s+directory|ntfs|win32k|powershell|edge|print\s+spooler|netlogon|clfs|mshtml)\b/i,
    /\bwindows\b/i,
    /\bmsrc\b/i,
    /\bwin32k\b/i,
    /\bmicrosoft\s+(?:exchange|sharepoint|office|sql\s+server|edge|iis|teams|outlook)\b/i,
  ],
  macos: [
    /\bmacos\b/i,
    /\bmac\s*os\b/i,
    /\bmac\s+os\s+x\b/i,
    /\bos\s*x\b/i,
    /\bmacbook\b/i,
    /\bapple\s+silicon\b/i,
    /\bxnu\s+kernel\b/i,
  ],
};

// Strip "X Window System" / "X-Windows server" before matching Windows
const WINDOWS_FALSE_POSITIVE = /\bx[\s-]windows?(?:\s+(?:system|server))?\b/gi;

export function detectPlatforms(item: AdvisoryItem): Platform[] {
  const haystack = [item.title, item.description, ...item.affectedProducts].join(' \n ');
  const found = new Set<Platform>();

  for (const [platform, patterns] of Object.entries(PLATFORM_PATTERNS) as Array<[Platform, RegExp[]]>) {
    const target = platform === 'windows' ? haystack.replace(WINDOWS_FALSE_POSITIVE, '') : haystack;
    for (const re of patterns) {
      if (re.test(target)) {
        found.add(platform);
        break;
      }
    }
  }

  return Array.from(found);
}

export function detectRce(item: AdvisoryItem): { isRce: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const normalizedCwes = item.cwes.map((c) => c.toUpperCase().trim());

  for (const cwe of normalizedCwes) {
    if (RCE_CWES.has(cwe)) {
      reasons.push(`CWE: ${cwe}`);
    }
  }

  const haystack = `${item.title}\n${item.description}`;
  for (const re of RCE_REGEXES) {
    const m = haystack.match(re);
    if (m) {
      reasons.push(`RCE pattern: "${m[0]}"`);
      break;
    }
  }

  return { isRce: reasons.length > 0, reasons };
}

export function normalizeSeverity(score?: number, raw?: Severity): Severity {
  if (typeof score === 'number' && !Number.isNaN(score)) {
    if (score >= 9.0) return 'CRITICAL';
    if (score >= 7.0) return 'HIGH';
    if (score >= 4.0) return 'MEDIUM';
    if (score > 0) return 'LOW';
  }
  return raw ?? 'UNKNOWN';
}

export function evaluateItem(item: AdvisoryItem, minCriticalCvss = 9.0): MatchResult {
  const platforms = detectPlatforms(item);
  const { isRce, reasons } = detectRce(item);
  const computedSeverity = normalizeSeverity(item.cvssScore, item.severity);

  const haystack = `${item.title}\n${item.description}`;
  const isPreAuth = Boolean(item.preAuth) || PRE_AUTH_REGEX.test(haystack);
  const isZeroDay = Boolean(item.zeroDay) || ZERO_DAY_REGEX.test(haystack);
  const hasPoc = item.pocUrls.length > 0;
  const isHighOrCrit = computedSeverity === 'CRITICAL' || computedSeverity === 'HIGH';

  const isVeryCritical =
    (typeof item.cvssScore === 'number' && item.cvssScore >= minCriticalCvss) ||
    computedSeverity === 'CRITICAL' ||
    Boolean(item.isKev) ||
    Boolean(item.activelyExploited) ||
    isZeroDay ||
    (isRce && isPreAuth) ||
    (isRce && hasPoc && (isHighOrCrit || computedSeverity === 'UNKNOWN'));

  const matchReasons = [...reasons];
  if (platforms.length > 0) {
    matchReasons.push(`Platform: ${platforms.join(', ')}`);
  }
  if (typeof item.cvssScore === 'number') {
    matchReasons.push(`CVSS: ${item.cvssScore.toFixed(1)}`);
  } else if (computedSeverity !== 'UNKNOWN') {
    matchReasons.push(`Severity: ${computedSeverity}`);
  }
  if (item.isKev) matchReasons.push('CISA KEV (Aktif İstismar)');
  if (item.activelyExploited) matchReasons.push('Aktif Saldırı Tespit Edildi');
  if (isZeroDay) matchReasons.push('0-Day / In-the-Wild');
  if (isPreAuth) matchReasons.push('Pre-Auth / Unauthenticated');
  if (hasPoc) matchReasons.push(`PoC Mevcut (${item.pocUrls.length})`);

  // Rule A: Target platforms (Android, iOS, Windows, macOS)
  // Notify on RCEs, or Critical/KEV/Exploited/PoC advisories on those platforms
  const platformMatch =
    platforms.length > 0 &&
    (isRce ||
      computedSeverity === 'CRITICAL' ||
      Boolean(item.isKev) ||
      Boolean(item.activelyExploited) ||
      isZeroDay ||
      hasPoc);

  // Rule B: Very critical RCEs on any platform
  const criticalRceMatch = isRce && isVeryCritical;

  return {
    shouldNotify: platformMatch || criticalRceMatch,
    platforms,
    isRce,
    isVeryCritical,
    computedSeverity,
    reasons: matchReasons,
  };
}
