export type Dictionary = Record<string, string>;

/**
 * Dictionaries per locale, `{name}` placeholders. A missing key falls back to the default locale, then to
 * the key itself, so a gap shows up in the chat instead of crashing. Escape parameters yourself for HTML.
 */
export class Locales {
  private readonly dicts = new Map<string, Dictionary>();

  constructor(readonly fallback = 'en') {}

  define(locale: string, dict: Dictionary): this {
    this.dicts.set(locale, dict);
    return this;
  }

  /** Adds keys to a locale (creating it if needed); a key defined again replaces the earlier text. */
  extend(locale: string, dict: Dictionary): this {
    this.dicts.set(locale, { ...(this.dicts.get(locale) ?? {}), ...dict });
    return this;
  }

  has(locale: string) { return this.dicts.has(locale); }
  list() { return [...this.dicts.keys()]; }
  /** The keys one locale defines: tests compare them, so no language silently lacks a text. */
  keys(locale: string) { return Object.keys(this.dicts.get(locale) ?? {}).sort(); }

  /** The user's chosen locale, else Telegram's language_code (also its base, "pt-br" → "pt"), else the fallback. */
  detect(languageCode?: string | null, preferred?: string | null): string {
    for (const c of [preferred, languageCode, languageCode?.split('-')[0]]) if (c && this.dicts.has(c)) return c;
    return this.fallback;
  }

  t(locale: string, key: string, params: Record<string, unknown> = {}): string {
    const text = this.dicts.get(locale)?.[key] ?? this.dicts.get(this.fallback)?.[key];
    if (text == null) return key;
    return text.replace(/\{(\w+)\}/g, (_, k: string) => (params[k] === undefined ? `{${k}}` : String(params[k])));
  }
}
