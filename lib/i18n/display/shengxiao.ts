/**
 * Localized display names for the 12 Chinese zodiac animals (生肖).
 * Keyed by the CJK glyph stored in structured data.
 */

import type { ShengXiao } from '@/types/bazi';
import type { Locale } from '@/lib/i18n/config';

const SHENGXIAO_NAMES: Record<Locale, Record<ShengXiao, string>> = {
  zh: { 鼠: '鼠', 牛: '牛', 虎: '虎', 兔: '兔', 龙: '龙', 蛇: '蛇', 马: '马', 羊: '羊', 猴: '猴', 鸡: '鸡', 狗: '狗', 猪: '猪' },
  en: { 鼠: 'Rat', 牛: 'Ox', 虎: 'Tiger', 兔: 'Rabbit', 龙: 'Dragon', 蛇: 'Snake', 马: 'Horse', 羊: 'Goat', 猴: 'Monkey', 鸡: 'Rooster', 狗: 'Dog', 猪: 'Pig' },
  ja: { 鼠: 'ねずみ', 牛: 'うし', 虎: 'とら', 兔: 'うさぎ', 龙: 'たつ', 蛇: 'へび', 马: 'うま', 羊: 'ひつじ', 猴: 'さる', 鸡: 'とり', 狗: 'いぬ', 猪: 'いのしし' },
  ko: { 鼠: '쥐', 牛: '소', 虎: '호랑이', 兔: '토끼', 龙: '용', 蛇: '뱀', 马: '말', 羊: '양', 猴: '원숭이', 鸡: '닭', 狗: '개', 猪: '돼지' },
  es: { 鼠: 'Rata', 牛: 'Buey', 虎: 'Tigre', 兔: 'Conejo', 龙: 'Dragón', 蛇: 'Serpiente', 马: 'Caballo', 羊: 'Cabra', 猴: 'Mono', 鸡: 'Gallo', 狗: 'Perro', 猪: 'Cerdo' },
  fr: { 鼠: 'Rat', 牛: 'Bœuf', 虎: 'Tigre', 兔: 'Lapin', 龙: 'Dragon', 蛇: 'Serpent', 马: 'Cheval', 羊: 'Chèvre', 猴: 'Singe', 鸡: 'Coq', 狗: 'Chien', 猪: 'Cochon' },
};

export function getShengXiaoName(sx: ShengXiao, locale: Locale): string {
  return SHENGXIAO_NAMES[locale][sx];
}
