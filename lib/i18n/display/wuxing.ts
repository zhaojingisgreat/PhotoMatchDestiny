/**
 * Localized display names for the Five Elements (五行).
 * Keyed by the CJK glyph stored in structured data.
 */

import type { WuXing } from '@/types/bazi';
import type { Locale } from '@/lib/i18n/config';

const WUXING_NAMES: Record<Locale, Record<WuXing, string>> = {
  zh: { 金: '金', 木: '木', 水: '水', 火: '火', 土: '土' },
  en: { 金: 'Metal', 木: 'Wood', 水: 'Water', 火: 'Fire', 土: 'Earth' },
  ja: { 金: '金', 木: '木', 水: '水', 火: '火', 土: '土' },
  ko: { 金: '금', 木: '목', 水: '수', 火: '화', 土: '토' },
  es: { 金: 'Metal', 木: 'Madera', 水: 'Agua', 火: 'Fuego', 土: 'Tierra' },
  fr: { 金: 'Métal', 木: 'Bois', 水: 'Eau', 火: 'Feu', 土: 'Terre' },
};

export function getWuXingName(wx: WuXing, locale: Locale): string {
  return WUXING_NAMES[locale][wx];
}
