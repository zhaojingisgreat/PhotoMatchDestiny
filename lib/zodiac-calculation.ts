/**
 * Western Zodiac (astrology) calculation & compatibility module
 */

import {
  ZodiacSign,
  ZodiacElement,
  ZodiacModality,
  ZodiacInfo,
  ZodiacCompatibility,
  ZodiacAnalysisResult,
} from '@/types/zodiac';

interface SignMeta {
  sign: ZodiacSign;
  symbol: string;
  element: ZodiacElement;
  modality: ZodiacModality;
  dateRange: string;
  traits: string[];
}

// Zodiac signs with metadata
const SIGNS: SignMeta[] = [
  { sign: 'Capricorn', symbol: '♑', element: 'Earth', modality: 'Cardinal', dateRange: 'Dec 22 – Jan 19', traits: ['Ambitious', 'Disciplined', 'Loyal'] },
  { sign: 'Aquarius', symbol: '♒', element: 'Air', modality: 'Fixed', dateRange: 'Jan 20 – Feb 18', traits: ['Independent', 'Inventive', 'Open-minded'] },
  { sign: 'Pisces', symbol: '♓', element: 'Water', modality: 'Mutable', dateRange: 'Feb 19 – Mar 20', traits: ['Compassionate', 'Intuitive', 'Dreamy'] },
  { sign: 'Aries', symbol: '♈', element: 'Fire', modality: 'Cardinal', dateRange: 'Mar 21 – Apr 19', traits: ['Bold', 'Energetic', 'Passionate'] },
  { sign: 'Taurus', symbol: '♉', element: 'Earth', modality: 'Fixed', dateRange: 'Apr 20 – May 20', traits: ['Grounded', 'Sensual', 'Reliable'] },
  { sign: 'Gemini', symbol: '♊', element: 'Air', modality: 'Mutable', dateRange: 'May 21 – Jun 20', traits: ['Curious', 'Witty', 'Adaptable'] },
  { sign: 'Cancer', symbol: '♋', element: 'Water', modality: 'Cardinal', dateRange: 'Jun 21 – Jul 22', traits: ['Nurturing', 'Loyal', 'Emotional'] },
  { sign: 'Leo', symbol: '♌', element: 'Fire', modality: 'Fixed', dateRange: 'Jul 23 – Aug 22', traits: ['Confident', 'Warm', 'Generous'] },
  { sign: 'Virgo', symbol: '♍', element: 'Earth', modality: 'Mutable', dateRange: 'Aug 23 – Sep 22', traits: ['Thoughtful', 'Practical', 'Devoted'] },
  { sign: 'Libra', symbol: '♎', element: 'Air', modality: 'Cardinal', dateRange: 'Sep 23 – Oct 22', traits: ['Charming', 'Fair-minded', 'Romantic'] },
  { sign: 'Scorpio', symbol: '♏', element: 'Water', modality: 'Fixed', dateRange: 'Oct 23 – Nov 21', traits: ['Intense', 'Passionate', 'Devoted'] },
  { sign: 'Sagittarius', symbol: '♐', element: 'Fire', modality: 'Mutable', dateRange: 'Nov 22 – Dec 21', traits: ['Adventurous', 'Optimistic', 'Free-spirited'] },
];

/**
 * Determine the Western zodiac sign for a given date.
 * Uses standard tropical zodiac date cutoffs.
 */
export function getZodiacSign(date: Date): SignMeta {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const byName = (name: ZodiacSign) => SIGNS.find((s) => s.sign === name)!;

  // [month, lastDay, sign] — a date belongs to `sign` if it falls on or before lastDay of that month block
  switch (month) {
    case 1:
      return day <= 19 ? byName('Capricorn') : byName('Aquarius');
    case 2:
      return day <= 18 ? byName('Aquarius') : byName('Pisces');
    case 3:
      return day <= 20 ? byName('Pisces') : byName('Aries');
    case 4:
      return day <= 19 ? byName('Aries') : byName('Taurus');
    case 5:
      return day <= 20 ? byName('Taurus') : byName('Gemini');
    case 6:
      return day <= 20 ? byName('Gemini') : byName('Cancer');
    case 7:
      return day <= 22 ? byName('Cancer') : byName('Leo');
    case 8:
      return day <= 22 ? byName('Leo') : byName('Virgo');
    case 9:
      return day <= 22 ? byName('Virgo') : byName('Libra');
    case 10:
      return day <= 22 ? byName('Libra') : byName('Scorpio');
    case 11:
      return day <= 21 ? byName('Scorpio') : byName('Sagittarius');
    case 12:
      return day <= 21 ? byName('Sagittarius') : byName('Capricorn');
    default:
      return byName('Capricorn');
  }
}

/**
 * Build zodiac info for a single person
 */
export function calculateZodiac(birthDate: Date, name?: string): ZodiacInfo {
  const meta = getZodiacSign(birthDate);
  return {
    name,
    sign: meta.sign,
    symbol: meta.symbol,
    element: meta.element,
    modality: meta.modality,
    dateRange: meta.dateRange,
    traits: meta.traits,
  };
}

/**
 * Elemental compatibility score
 */
function calculateElementScore(e1: ZodiacElement, e2: ZodiacElement): number {
  // Same element: deep understanding
  if (e1 === e2) return 85;
  // Complementary pairs (classic astrology): Fire+Air, Earth+Water
  const complementary: Record<ZodiacElement, ZodiacElement> = {
    Fire: 'Air',
    Air: 'Fire',
    Earth: 'Water',
    Water: 'Earth',
  };
  if (complementary[e1] === e2) return 90;
  // Challenging pairs: Fire+Water, Air+Earth
  const challenging: Record<ZodiacElement, ZodiacElement> = {
    Fire: 'Water',
    Water: 'Fire',
    Air: 'Earth',
    Earth: 'Air',
  };
  if (challenging[e1] === e2) return 60;
  return 72;
}

/**
 * Modality compatibility score
 */
function calculateModalityScore(m1: ZodiacModality, m2: ZodiacModality): number {
  if (m1 === m2) {
    // Same modality can mean shared drive but also friction
    return m1 === 'Fixed' ? 68 : 75;
  }
  // Different modalities generally balance each other
  return 82;
}

function generateElementAnalysis(e1: ZodiacElement, e2: ZodiacElement, s1: ZodiacSign, s2: ZodiacSign): string {
  if (e1 === e2) {
    return `Both ${s1} and ${s2} are ${e1} signs, so you instinctively understand each other's rhythm and emotional language. This shared element creates an easy, natural sense of familiarity.`;
  }
  const score = calculateElementScore(e1, e2);
  if (score >= 88) {
    return `${s1}'s ${e1} energy and ${s2}'s ${e2} energy are a classic complementary pairing — one fuels the other. ${e1 === 'Fire' || e2 === 'Fire' ? 'Fire brings passion while Air brings ideas and lightness.' : 'Earth brings stability while Water brings depth and emotion.'} Together you balance beautifully.`;
  }
  if (score >= 70) {
    return `${s1} (${e1}) and ${s2} (${e2}) blend two different energies. With a little awareness, your contrasts become a source of growth rather than friction.`;
  }
  return `${s1}'s ${e1} nature and ${s2}'s ${e2} nature pull in different directions, which can spark intensity. When you honor each other's pace, that very difference becomes magnetic.`;
}

function generateModalityAnalysis(m1: ZodiacModality, m2: ZodiacModality, s1: ZodiacSign, s2: ZodiacSign): string {
  if (m1 === m2) {
    return `Both of you share a ${m1} approach to life. ${m1 === 'Cardinal' ? 'You are both initiators, full of drive — just take turns leading.' : m1 === 'Fixed' ? 'You are both determined and loyal, though you may need to practice flexibility with each other.' : 'You are both adaptable and go-with-the-flow, keeping the relationship fresh and easygoing.'}`;
  }
  return `${s1} is ${m1} while ${s2} is ${m2}. This difference is actually a strength — one of you brings momentum and direction, the other brings balance and adaptability, so you naturally cover each other's blind spots.`;
}

function generateEmotionalAnalysis(e1: ZodiacElement, e2: ZodiacElement): string {
  const waterInvolved = e1 === 'Water' || e2 === 'Water';
  const fireInvolved = e1 === 'Fire' || e2 === 'Fire';
  if (waterInvolved && fireInvolved) {
    return 'Your emotional styles differ — one leads with feeling and intuition, the other with warmth and spontaneity. Communicating openly about needs turns this contrast into deep passion.';
  }
  if (e1 === e2 && e1 === 'Water') {
    return 'You both feel deeply and intuitively, creating a profound emotional bond. Just be mindful to give each other space when emotions run high.';
  }
  return 'Your emotional wiring is well-aligned, making it easy to feel seen and supported by one another. This creates a comfortable, secure connection.';
}

/**
 * Calculate zodiac compatibility between two people
 */
export function calculateZodiacCompatibility(z1: ZodiacInfo, z2: ZodiacInfo): ZodiacCompatibility {
  const elementScore = calculateElementScore(z1.element, z2.element);
  const modalityScore = calculateModalityScore(z1.modality, z2.modality);

  const score = Math.round(elementScore * 0.6 + modalityScore * 0.4);

  const elementAnalysis = generateElementAnalysis(z1.element, z2.element, z1.sign, z2.sign);
  const modalityAnalysis = generateModalityAnalysis(z1.modality, z2.modality, z1.sign, z2.sign);
  const emotionalAnalysis = generateEmotionalAnalysis(z1.element, z2.element);

  let overall = '';
  if (score >= 85) {
    overall = `${z1.sign} and ${z2.sign} make a radiant astrological pair. The stars align in your favor — you share natural chemistry, emotional understanding, and a complementary energy that helps you grow together. This is a connection worth cherishing.`;
  } else if (score >= 72) {
    overall = `${z1.sign} and ${z2.sign} are a strong astrological match. You balance each other well, and with open communication your differences become your greatest strengths. A promising foundation for lasting love.`;
  } else {
    overall = `${z1.sign} and ${z2.sign} are an intriguing astrological pairing. Your contrasts create spark and intensity. With patience and mutual respect, this is a relationship that can deepen into something powerful and transformative.`;
  }

  // Strengths & challenges
  const strengths: string[] = [];
  const challenges: string[] = [];

  if (elementScore >= 85) {
    strengths.push('Natural elemental chemistry and intuitive understanding');
  } else if (elementScore < 65) {
    challenges.push('Different elemental energies may require conscious balancing');
  }

  if (modalityScore >= 80) {
    strengths.push('Complementary approaches that cover each other\'s blind spots');
  } else if (modalityScore < 70) {
    challenges.push('Shared stubborn streak — practice flexibility with each other');
  }

  if (z1.element === z2.element) {
    strengths.push('Shared emotional language and effortless familiarity');
  }

  if (strengths.length === 0) {
    strengths.push('A dynamic that keeps the relationship exciting and alive');
  }
  if (challenges.length === 0) {
    challenges.push('Keep nurturing open communication to maintain your harmony');
  }

  return {
    score,
    elementScore,
    modalityScore,
    analysis: {
      element: elementAnalysis,
      modality: modalityAnalysis,
      emotional: emotionalAnalysis,
      overall,
    },
    strengths,
    challenges,
  };
}

/**
 * Full zodiac analysis for both people
 */
export function analyzeZodiac(
  person1Date: Date,
  person2Date: Date,
  person1Name?: string,
  person2Name?: string
): ZodiacAnalysisResult {
  const person1 = calculateZodiac(person1Date, person1Name);
  const person2 = calculateZodiac(person2Date, person2Name);
  const compatibility = calculateZodiacCompatibility(person1, person2);

  return {
    person1,
    person2,
    compatibility,
  };
}
