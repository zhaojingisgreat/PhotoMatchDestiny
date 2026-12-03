/**
 * Dictionary access + dot-path translation helper.
 *
 * `getMessages(locale)` returns the full typed message object for a locale
 * (falling back to English). `translate(messages, 'a.b.c')` resolves a dot
 * path to a string, falling back to English and finally to the raw key.
 */

import { Locale, DEFAULT_LOCALE } from './config';
import { en, type Messages } from './dictionaries/en';
import { zh } from './dictionaries/zh';
import { ja } from './dictionaries/ja';
import { ko } from './dictionaries/ko';
import { es } from './dictionaries/es';
import { fr } from './dictionaries/fr';

export type { Messages };

export const dictionaries: Record<Locale, Messages> = {
  en,
  zh,
  ja,
  ko,
  es,
  fr,
};

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function resolve(obj: any, parts: string[]): unknown {
  let cur: any = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

/**
 * Resolve a dot-path to a string. Falls back to English, then the raw key.
 */
export function translate(messages: Messages, path: string): string {
  const parts = path.split('.');
  const value = resolve(messages, parts);
  if (typeof value === 'string') return value;
  const fallback = resolve(dictionaries[DEFAULT_LOCALE], parts);
  if (typeof fallback === 'string') return fallback;
  return path;
}
