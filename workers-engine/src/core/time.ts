/** Bot API times and cron are UTC. These helpers keep local-time logic explicit; offsets are minutes east of UTC. */

export const nowUtc = () => Math.floor(Date.now() / 1000);

export const utcToLocalDate = (unixSec: number, tzOffsetMinutes = 0) => new Date(unixSec * 1000 + tzOffsetMinutes * 60_000);

export const localHour = (unixSec: number, tzOffsetMinutes = 0) => utcToLocalDate(unixSec, tzOffsetMinutes).getUTCHours();

export const isLocalHour = (unixSec: number, tzOffsetMinutes: number, hour: number) => localHour(unixSec, tzOffsetMinutes) === hour;

export function isLocalTime(unixSec: number, tzOffsetMinutes: number, hour: number, minute = 0): boolean {
  const d = utcToLocalDate(unixSec, tzOffsetMinutes);
  return d.getUTCHours() === hour && d.getUTCMinutes() === minute;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function formatUtcClock(unixSec: number): string {
  const d = new Date(unixSec * 1000);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

/** "14:05 (UTC+3)" */
export function formatLocalClock(unixSec: number, tzOffsetMinutes: number): string {
  const d = utcToLocalDate(unixSec, tzOffsetMinutes);
  return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} (${formatOffset(tzOffsetMinutes)})`;
}

export function formatOffset(min: number): string {
  if (!min) return 'UTC';
  const a = Math.abs(min);
  return `UTC${min > 0 ? '+' : '-'}${Math.floor(a / 60)}${a % 60 ? `:${pad(a % 60)}` : ''}`;
}

/** "+3", "-5", "+05:30", "UTC+3" → minutes; null when it is not an offset between -12:00 and +14:00. */
export function parseOffset(text: string): number | null {
  const m = /^(?:utc|gmt)?\s*([+-])\s*(\d{1,2})(?::?(\d{2}))?$/i.exec(text.trim());
  if (!m) return null;
  const min = (Number(m[2]) * 60 + Number(m[3] ?? 0)) * (m[1] === '-' ? -1 : 1);
  return min >= -720 && min <= 840 ? min : null;
}
