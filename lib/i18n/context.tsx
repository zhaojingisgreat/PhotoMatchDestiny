'use client';

/**
 * Client-side i18n provider.
 *
 * Initializes to DEFAULT_LOCALE on the server / first client render to avoid
 * hydration mismatches, then (in an effect) adopts the persisted preference
 * or the best browser-detected locale. `setLocale` persists to localStorage
 * and updates <html lang>.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Locale,
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  HTML_LANG,
  isLocale,
  detectBrowserLocale,
} from './config';
import { getMessages, translate, type Messages } from './t';

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (path: string) => string;
  messages: Messages;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  children,
  initialLocale,
}: {
  children: React.ReactNode;
  /** Optional server-provided hint (e.g. a shared result's generation locale). */
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale ?? DEFAULT_LOCALE);

  // On mount, adopt persisted preference or browser locale (unless an explicit
  // initialLocale was provided, which already reflects an intentional choice).
  // The sync setState here is intentional: hydration must start from
  // DEFAULT_LOCALE (server and first client render agree), then converge to
  // the stored/detected locale — the canonical i18n hydration pattern.
  useEffect(() => {
    if (initialLocale) return;
    try {
      const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (stored && isLocale(stored)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLocaleState(stored);
        return;
      }
    } catch {
      // localStorage unavailable (private mode etc.) — fall through to detection
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocaleState(detectBrowserLocale());
  }, [initialLocale]);

  // Keep <html lang> in sync with the active locale.
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = HTML_LANG[locale];
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore persistence failures
    }
  }, []);

  const messages = useMemo(() => getMessages(locale), [locale]);
  const t = useCallback((path: string) => translate(messages, path), [messages]);

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t, messages }),
    [locale, setLocale, t, messages]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
