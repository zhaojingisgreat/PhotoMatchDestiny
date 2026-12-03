/**
 * i18n configuration — supported locales, default, detection.
 */

export const LOCALES = ['zh', 'en', 'ja', 'ko', 'es', 'fr'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

// Native display names for the language switcher
export const LOCALE_LABELS: Record<Locale, string> = {
  zh: '中文',
  en: 'English',
  ja: '日本語',
  ko: '한국어',
  es: 'Español',
  fr: 'Français',
};

// localStorage key for the persisted preference
export const LOCALE_STORAGE_KEY = 'pmd-locale';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/**
 * Pick the closest supported locale for a BCP-47 language tag
 * (e.g. "zh-CN" -> "zh", "pt-BR" -> "en"). Falls back to DEFAULT_LOCALE.
 */
export function matchLocale(languageTag: string | undefined | null): Locale {
  if (!languageTag) return DEFAULT_LOCALE;
  const base = languageTag.toLowerCase().split('-')[0];
  if (isLocale(base)) return base;
  return DEFAULT_LOCALE;
}

/**
 * Detect the best locale from the browser. Safe to call on the server
 * (returns DEFAULT_LOCALE when navigator is unavailable).
 */
export function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return DEFAULT_LOCALE;
  const languages = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language];
  for (const lang of languages) {
    const matched = matchLocale(lang);
    // matchLocale falls back to DEFAULT_LOCALE; only accept a real base match
    const base = lang?.toLowerCase().split('-')[0];
    if (isLocale(base)) return matched;
  }
  return DEFAULT_LOCALE;
}

// BCP-47 tags for <html lang> per locale
export const HTML_LANG: Record<Locale, string> = {
  zh: 'zh-CN',
  en: 'en',
  ja: 'ja',
  ko: 'ko',
  es: 'es',
  fr: 'fr',
};
