/**
 * 综合匹配度计算模块
 */

import { AIAnalysisResult, OverallResult } from '@/types/analysis';
import { BaziAnalysisResult } from '@/types/bazi';
import { ZodiacAnalysisResult } from '@/types/zodiac';
import { calculateAIOverallScore } from './ai-analysis';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config';

/**
 * 计算综合匹配度
 */
export function calculateOverallCompatibility(
  aiAnalysis: AIAnalysisResult,
  baziAnalysis: BaziAnalysisResult,
  zodiacAnalysis: ZodiacAnalysisResult,
  sessionId: string,
  photoData?: string,
  locale: Locale = DEFAULT_LOCALE
): OverallResult {
  // AI 分析综合得分
  const aiScore = calculateAIOverallScore(aiAnalysis);

  // 八字分析得分
  const baziScore = baziAnalysis.compatibility.score;

  // 星座分析得分
  const zodiacScore = zodiacAnalysis.compatibility.score;

  // 综合得分（AI 50% + 八字 25% + 星座 25%）
  const overallScore = Math.round(aiScore * 0.5 + baziScore * 0.25 + zodiacScore * 0.25);

  // Rating key（显示名按 locale 实时解析）
  let rating: OverallResult['rating'];
  if (overallScore >= 90) {
    rating = 'perfect';
  } else if (overallScore >= 80) {
    rating = 'high';
  } else if (overallScore >= 70) {
    rating = 'well';
  } else if (overallScore >= 60) {
    rating = 'ok';
  } else {
    rating = 'low';
  }

  return {
    sessionId,
    timestamp: new Date(),
    photoData,
    aiAnalysis,
    baziAnalysis,
    zodiacAnalysis,
    overallScore,
    rating,
    locale,
  };
}
