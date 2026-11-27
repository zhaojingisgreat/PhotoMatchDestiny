/**
 * Western Zodiac (astrology) type definitions
 */

export type ZodiacSign =
  | 'Aries'
  | 'Taurus'
  | 'Gemini'
  | 'Cancer'
  | 'Leo'
  | 'Virgo'
  | 'Libra'
  | 'Scorpio'
  | 'Sagittarius'
  | 'Capricorn'
  | 'Aquarius'
  | 'Pisces';

export type ZodiacElement = 'Fire' | 'Earth' | 'Air' | 'Water';
export type ZodiacModality = 'Cardinal' | 'Fixed' | 'Mutable';

// Single person's zodiac info
export interface ZodiacInfo {
  name?: string;
  sign: ZodiacSign;
  symbol: string; // Unicode symbol, e.g. ♈
  element: ZodiacElement;
  modality: ZodiacModality;
  dateRange: string; // e.g. "Mar 21 – Apr 19"
  traits: string[]; // key personality traits
}

// Zodiac compatibility result
export interface ZodiacCompatibility {
  score: number; // 0-100
  elementScore: number; // elemental harmony
  modalityScore: number; // modality dynamic
  analysis: {
    element: string; // elemental compatibility text
    modality: string; // modality dynamic text
    emotional: string; // emotional connection text
    overall: string; // overall summary
  };
  strengths: string[]; // relationship strengths
  challenges: string[]; // things to watch
}

// Full zodiac analysis (both people)
export interface ZodiacAnalysisResult {
  person1: ZodiacInfo;
  person2: ZodiacInfo;
  compatibility: ZodiacCompatibility;
}
