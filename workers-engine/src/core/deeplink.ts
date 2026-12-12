/** Deep links: `t.me/<bot>?start=<payload>` arrives as `/start <payload>`. Payload: `name_arg1_arg2` or `name:arg1:arg2`. */
export function parseStartParam(args: string): { name: string; args: string[]; raw: string } | null {
  const raw = args.trim();
  if (!raw) return null;
  const sep = raw.includes(':') ? ':' : '_';
  const [name = '', ...rest] = raw.split(sep);
  return { name: name.toLowerCase(), args: rest, raw };
}

/** Telegram allows 1–64 characters A–Z a–z 0–9 _ - in a start payload. */
export function startLink(botUsername: string, payload?: string): string {
  if (payload && !/^[\w-]{1,64}$/.test(payload)) throw new Error('start payload: 1-64 of A-Z a-z 0-9 _ -');
  return `https://t.me/${botUsername}${payload ? `?start=${payload}` : ''}`;
}
