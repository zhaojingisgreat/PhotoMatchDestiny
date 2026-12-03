/**
 * Localized display names for Western zodiac: signs, elements, modalities,
 * date ranges, and trait keywords. Keyed by the English enum keys stored in
 * structured data.
 */

import type { ZodiacSign, ZodiacElement, ZodiacModality } from '@/types/zodiac';
import type { Locale } from '@/lib/i18n/config';

const SIGN_NAMES: Record<Locale, Record<ZodiacSign, string>> = {
  zh: { Aries: '白羊座', Taurus: '金牛座', Gemini: '双子座', Cancer: '巨蟹座', Leo: '狮子座', Virgo: '处女座', Libra: '天秤座', Scorpio: '天蝎座', Sagittarius: '射手座', Capricorn: '摩羯座', Aquarius: '水瓶座', Pisces: '双鱼座' },
  en: { Aries: 'Aries', Taurus: 'Taurus', Gemini: 'Gemini', Cancer: 'Cancer', Leo: 'Leo', Virgo: 'Virgo', Libra: 'Libra', Scorpio: 'Scorpio', Sagittarius: 'Sagittarius', Capricorn: 'Capricorn', Aquarius: 'Aquarius', Pisces: 'Pisces' },
  ja: { Aries: '牡羊座', Taurus: '牡牛座', Gemini: '双子座', Cancer: '蟹座', Leo: '獅子座', Virgo: '乙女座', Libra: '天秤座', Scorpio: '蠍座', Sagittarius: '射手座', Capricorn: '山羊座', Aquarius: '水瓶座', Pisces: '魚座' },
  ko: { Aries: '양자리', Taurus: '황소자리', Gemini: '쌍둥이자리', Cancer: '게자리', Leo: '사자자리', Virgo: '처녀자리', Libra: '천칭자리', Scorpio: '전갈자리', Sagittarius: '궁수자리', Capricorn: '염소자리', Aquarius: '물병자리', Pisces: '물고기자리' },
  es: { Aries: 'Aries', Taurus: 'Tauro', Gemini: 'Géminis', Cancer: 'Cáncer', Leo: 'Leo', Virgo: 'Virgo', Libra: 'Libra', Scorpio: 'Escorpio', Sagittarius: 'Sagitario', Capricorn: 'Capricornio', Aquarius: 'Acuario', Pisces: 'Piscis' },
  fr: { Aries: 'Bélier', Taurus: 'Taureau', Gemini: 'Gémeaux', Cancer: 'Cancer', Leo: 'Lion', Virgo: 'Vierge', Libra: 'Balance', Scorpio: 'Scorpion', Sagittarius: 'Sagittaire', Capricorn: 'Capricorne', Aquarius: 'Verseau', Pisces: 'Poissons' },
};

const ELEMENT_NAMES: Record<Locale, Record<ZodiacElement, string>> = {
  zh: { Fire: '火象', Earth: '土象', Air: '风象', Water: '水象' },
  en: { Fire: 'Fire', Earth: 'Earth', Air: 'Air', Water: 'Water' },
  ja: { Fire: '火', Earth: '地', Air: '風', Water: '水' },
  ko: { Fire: '불', Earth: '흙', Air: '공기', Water: '물' },
  es: { Fire: 'Fuego', Earth: 'Tierra', Air: 'Aire', Water: 'Agua' },
  fr: { Fire: 'Feu', Earth: 'Terre', Air: 'Air', Water: 'Eau' },
};

const MODALITY_NAMES: Record<Locale, Record<ZodiacModality, string>> = {
  zh: { Cardinal: '基本宫', Fixed: '固定宫', Mutable: '变动宫' },
  en: { Cardinal: 'Cardinal', Fixed: 'Fixed', Mutable: 'Mutable' },
  ja: { Cardinal: '活動宮', Fixed: '不動宮', Mutable: '柔軟宮' },
  ko: { Cardinal: '활동궁', Fixed: '고정궁', Mutable: '변통궁' },
  es: { Cardinal: 'Cardinal', Fixed: 'Fijo', Mutable: 'Mutable' },
  fr: { Cardinal: 'Cardinal', Fixed: 'Fixe', Mutable: 'Mutable' },
};

// Date ranges keyed by sign; same across locales (localized month abbreviations)
const DATE_RANGES: Record<Locale, Record<ZodiacSign, string>> = {
  en: { Capricorn: 'Dec 22 – Jan 19', Aquarius: 'Jan 20 – Feb 18', Pisces: 'Feb 19 – Mar 20', Aries: 'Mar 21 – Apr 19', Taurus: 'Apr 20 – May 20', Gemini: 'May 21 – Jun 20', Cancer: 'Jun 21 – Jul 22', Leo: 'Jul 23 – Aug 22', Virgo: 'Aug 23 – Sep 22', Libra: 'Sep 23 – Oct 22', Scorpio: 'Oct 23 – Nov 21', Sagittarius: 'Nov 22 – Dec 21' },
  zh: { Capricorn: '12月22日 – 1月19日', Aquarius: '1月20日 – 2月18日', Pisces: '2月19日 – 3月20日', Aries: '3月21日 – 4月19日', Taurus: '4月20日 – 5月20日', Gemini: '5月21日 – 6月20日', Cancer: '6月21日 – 7月22日', Leo: '7月23日 – 8月22日', Virgo: '8月23日 – 9月22日', Libra: '9月23日 – 10月22日', Scorpio: '10月23日 – 11月21日', Sagittarius: '11月22日 – 12月21日' },
  ja: { Capricorn: '12月22日 – 1月19日', Aquarius: '1月20日 – 2月18日', Pisces: '2月19日 – 3月20日', Aries: '3月21日 – 4月19日', Taurus: '4月20日 – 5月20日', Gemini: '5月21日 – 6月20日', Cancer: '6月21日 – 7月22日', Leo: '7月23日 – 8月22日', Virgo: '8月23日 – 9月22日', Libra: '9月23日 – 10月22日', Scorpio: '10月23日 – 11月21日', Sagittarius: '11月22日 – 12月21日' },
  ko: { Capricorn: '12월 22일 – 1월 19일', Aquarius: '1월 20일 – 2월 18일', Pisces: '2월 19일 – 3월 20일', Aries: '3월 21일 – 4월 19일', Taurus: '4월 20일 – 5월 20일', Gemini: '5월 21일 – 6월 20일', Cancer: '6월 21일 – 7월 22일', Leo: '7월 23일 – 8월 22일', Virgo: '8월 23일 – 9월 22일', Libra: '9월 23일 – 10월 22일', Scorpio: '10월 23일 – 11월 21일', Sagittarius: '11월 22일 – 12월 21일' },
  es: { Capricorn: '22 dic – 19 ene', Aquarius: '20 ene – 18 feb', Pisces: '19 feb – 20 mar', Aries: '21 mar – 19 abr', Taurus: '20 abr – 20 may', Gemini: '21 may – 20 jun', Cancer: '21 jun – 22 jul', Leo: '23 jul – 22 ago', Virgo: '23 ago – 22 sep', Libra: '23 sep – 22 oct', Scorpio: '23 oct – 21 nov', Sagittarius: '22 nov – 21 dic' },
  fr: { Capricorn: '22 déc – 19 jan', Aquarius: '20 jan – 18 fév', Pisces: '19 fév – 20 mar', Aries: '21 mar – 19 avr', Taurus: '20 avr – 20 mai', Gemini: '21 mai – 20 juin', Cancer: '21 juin – 22 juil', Leo: '23 juil – 22 août', Virgo: '23 août – 22 sep', Libra: '23 sep – 22 oct', Scorpio: '23 oct – 21 nov', Sagittarius: '22 nov – 21 déc' },
};

// Trait keyword triples keyed by sign (ported from original English SIGNS metadata)
const TRAITS: Record<Locale, Record<ZodiacSign, string[]>> = {
  en: {
    Capricorn: ['Ambitious', 'Disciplined', 'Loyal'], Aquarius: ['Independent', 'Inventive', 'Open-minded'], Pisces: ['Compassionate', 'Intuitive', 'Dreamy'], Aries: ['Bold', 'Energetic', 'Passionate'], Taurus: ['Grounded', 'Sensual', 'Reliable'], Gemini: ['Curious', 'Witty', 'Adaptable'], Cancer: ['Nurturing', 'Loyal', 'Emotional'], Leo: ['Confident', 'Warm', 'Generous'], Virgo: ['Thoughtful', 'Practical', 'Devoted'], Libra: ['Charming', 'Fair-minded', 'Romantic'], Scorpio: ['Intense', 'Passionate', 'Devoted'], Sagittarius: ['Adventurous', 'Optimistic', 'Free-spirited'],
  },
  zh: {
    Capricorn: ['有野心', '自律', '忠诚'], Aquarius: ['独立', '富创造力', '思想开放'], Pisces: ['富同情心', '直觉敏锐', '浪漫梦幻'], Aries: ['勇敢', '充满活力', '热情'], Taurus: ['踏实', '感性', '可靠'], Gemini: ['好奇', '机智', '适应力强'], Cancer: ['体贴', '忠诚', '感性'], Leo: ['自信', '热情', '慷慨'], Virgo: ['细心', '务实', '专一'], Libra: ['迷人', '公正', '浪漫'], Scorpio: ['强烈', '热情', '专一'], Sagittarius: ['爱冒险', '乐观', '自由'],
  },
  ja: {
    Capricorn: ['野心的', '自律的', '忠実'], Aquarius: ['独立心', '発明的', '開放的'], Pisces: ['思いやり', '直感的', '夢見がち'], Aries: ['大胆', 'エネルギッシュ', '情熱的'], Taurus: ['地に足がつく', '官能的', '信頼できる'], Gemini: ['好奇心旺盛', '機知に富む', '順応性'], Cancer: ['世話好き', '忠実', '感情豊か'], Leo: ['自信家', '温かい', '寛大'], Virgo: ['思慮深い', '実用的', '献身的'], Libra: ['魅力的', '公平', 'ロマンチック'], Scorpio: ['強烈', '情熱的', '献身的'], Sagittarius: ['冒険的', '楽観的', '自由奔放'],
  },
  ko: {
    Capricorn: ['야심찬', '자기 수양', '충실한'], Aquarius: ['독립적', '창의적', '개방적'], Pisces: ['공감하는', '직관적', '몽상적'], Aries: ['대담한', '활기찬', '열정적'], Taurus: ['현실적', '감각적', '믿음직한'], Gemini: ['호기심 많은', '재치있는', '적응력'], Cancer: ['보살피는', '충실한', '감성적'], Leo: ['자신감', '따뜻한', '관대한'], Virgo: ['사려깊은', '실용적', '헌신적'], Libra: ['매력적', '공정한', '낭만적'], Scorpio: ['강렬한', '열정적', '헌신적'], Sagittarius: ['모험적', '낙관적', '자유로운'],
  },
  es: {
    Capricorn: ['Ambicioso', 'Disciplinado', 'Leal'], Aquarius: ['Independiente', 'Inventivo', 'Abierto'], Pisces: ['Compasivo', 'Intuitivo', 'Soñador'], Aries: ['Audaz', 'Enérgico', 'Apasionado'], Taurus: ['Firme', 'Sensual', 'Fiable'], Gemini: ['Curioso', 'Ingenioso', 'Adaptable'], Cancer: ['Protector', 'Leal', 'Emocional'], Leo: ['Seguro', 'Cálido', 'Generoso'], Virgo: ['Reflexivo', 'Práctico', 'Devoto'], Libra: ['Encantador', 'Justo', 'Romántico'], Scorpio: ['Intenso', 'Apasionado', 'Devoto'], Sagittarius: ['Aventurero', 'Optimista', 'Libre'],
  },
  fr: {
    Capricorn: ['Ambitieux', 'Discipliné', 'Loyal'], Aquarius: ['Indépendant', 'Inventif', 'Ouvert'], Pisces: ['Compatissant', 'Intuitif', 'Rêveur'], Aries: ['Audacieux', 'Énergique', 'Passionné'], Taurus: ['Ancré', 'Sensuel', 'Fiable'], Gemini: ['Curieux', 'Spirituel', 'Adaptable'], Cancer: ['Protecteur', 'Loyal', 'Émotif'], Leo: ['Confiant', 'Chaleureux', 'Généreux'], Virgo: ['Réfléchi', 'Pratique', 'Dévoué'], Libra: ['Charmant', 'Équitable', 'Romantique'], Scorpio: ['Intense', 'Passionné', 'Dévoué'], Sagittarius: ['Aventurier', 'Optimiste', 'Libre'],
  },
};

export function getSignName(sign: ZodiacSign, locale: Locale): string {
  return SIGN_NAMES[locale][sign];
}

export function getElementName(element: ZodiacElement, locale: Locale): string {
  return ELEMENT_NAMES[locale][element];
}

export function getModalityName(modality: ZodiacModality, locale: Locale): string {
  return MODALITY_NAMES[locale][modality];
}

export function getDateRange(sign: ZodiacSign, locale: Locale): string {
  return DATE_RANGES[locale][sign];
}

export function getTraits(sign: ZodiacSign, locale: Locale): string[] {
  return TRAITS[locale][sign];
}
