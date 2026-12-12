export class InputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'InputError';
  }
}

export function requireText(raw, minLen = 1, maxLen = 500, label = 'Input') {
  const s = String(raw ?? '').trim();
  if (s.length < minLen || s.length > maxLen) {
    throw new InputError(`${label} must be ${minLen}–${maxLen} characters.`);
  }
  return s;
}

export function requireUrl(raw) {
  const s = String(raw ?? '').trim();
  let u;
  try {
    u = new URL(s);
  } catch {
    throw new InputError('Invalid URL.');
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') {
    throw new InputError('URL must use http or https.');
  }
  return u.toString();
}

export function requireInt(raw, min, max, label = 'Number') {
  const n = Number(String(raw ?? '').trim());
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new InputError(`${label} must be an integer between ${min} and ${max}.`);
  }
  return n;
}
