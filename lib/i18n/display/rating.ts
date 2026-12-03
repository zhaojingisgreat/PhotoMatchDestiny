/**
 * Localized display names for the 5 compatibility rating keys.
 */

import type { RatingKey } from '@/types/analysis';
import type { Locale } from '@/lib/i18n/config';

const RATING_NAMES: Record<Locale, Record<RatingKey, string>> = {
  zh: { perfect: '天作之合', high: '非常般配', well: '良配', ok: '合得来', low: '尚需磨合' },
  en: { perfect: 'Perfect Match', high: 'Highly Compatible', well: 'Well Matched', ok: 'Compatible', low: 'Needs Work' },
  ja: { perfect: '運命の相手', high: '相性抜群', well: '好相性', ok: '相性良好', low: '努力が必要' },
  ko: { perfect: '천생연분', high: '매우 잘 맞음', well: '좋은 궁합', ok: '잘 맞음', low: '노력 필요' },
  es: { perfect: 'Pareja Perfecta', high: 'Muy Compatibles', well: 'Buena Pareja', ok: 'Compatibles', low: 'Requiere Esfuerzo' },
  fr: { perfect: 'Couple Parfait', high: 'Très Compatibles', well: 'Bien Assortis', ok: 'Compatibles', low: 'À Travailler' },
};

export function getRatingName(rating: RatingKey, locale: Locale): string {
  return RATING_NAMES[locale][rating];
}
