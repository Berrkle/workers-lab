import { UserError } from './errors';

/** Input checks that throw UserError, so the dispatcher shows the message and the conversation stays where it was. */

export function requireText(value: unknown, message = 'Please send text.'): string {
  const text = String(value ?? '').trim();
  if (!text) throw new UserError(message);
  return text;
}

export function requireEmail(value: unknown, message = "That doesn't look like a valid email address."): string {
  const email = String(value ?? '').trim();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new UserError(message);
  return email;
}

export function requireInt(value: unknown, { min, max, name = 'value' }: { min?: number; max?: number; name?: string } = {}): number {
  const n = Number(String(value ?? '').trim());
  if (!Number.isInteger(n)) throw new UserError(`Please send a whole number for ${name}.`);
  if (min !== undefined && n < min) throw new UserError(`Must be at least ${min}.`);
  if (max !== undefined && n > max) throw new UserError(`Must be at most ${max}.`);
  return n;
}

export function requireUrl(value: unknown, message = 'Please send a valid http(s) URL.'): string {
  try {
    const u = new URL(String(value ?? '').trim());
    if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error();
    return u.toString();
  } catch {
    throw new UserError(message);
  }
}

export function maxLength(value: unknown, n: number, message?: string): string {
  const s = String(value ?? '');
  if (s.length > n) throw new UserError(message ?? `Too long (max ${n}).`);
  return s;
}

export function requireChoice<T extends string>(value: unknown, choices: readonly T[], message = 'Please pick one of the options.'): T {
  const v = String(value ?? '').trim() as T;
  if (!choices.includes(v)) throw new UserError(message);
  return v;
}
