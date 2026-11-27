/**
 * 综合匹配度计算模块
 */

import { AIAnalysisResult, OverallResult } from '@/types/analysis';
import { BaziAnalysisResult } from '@/types/bazi';
import { ZodiacAnalysisResult } from '@/types/zodiac';
import { calculateAIOverallScore } from './ai-analysis';

/**
 * 计算综合匹配度
 */
export function calculateOverallCompatibility(
  aiAnalysis: AIAnalysisResult,
  baziAnalysis: BaziAnalysisResult,
  zodiacAnalysis: ZodiacAnalysisResult,
  sessionId: string,
  photoData?: string
): OverallResult {
  // AI 分析综合得分
  const aiScore = calculateAIOverallScore(aiAnalysis);

  // 八字分析得分
  const baziScore = baziAnalysis.compatibility.score;

  // 星座分析得分
  const zodiacScore = zodiacAnalysis.compatibility.score;

  // 综合得分（AI 50% + 八字 25% + 星座 25%）
  const overallScore = Math.round(aiScore * 0.5 + baziScore * 0.25 + zodiacScore * 0.25);

  // Rating
  let rating: OverallResult['rating'];
  if (overallScore >= 90) {
    rating = 'Perfect Match';
  } else if (overallScore >= 80) {
    rating = 'Highly Compatible';
  } else if (overallScore >= 70) {
    rating = 'Well Matched';
  } else if (overallScore >= 60) {
    rating = 'Compatible';
  } else {
    rating = 'Needs Work';
  }

  // Overall recommendations
  const recommendations: string[] = [];

  // Extract suggestions from AI analysis
  if (aiAnalysis.personality.compatibilityScore >= 85) {
    recommendations.push('Your personalities complement each other beautifully — a key foundation for a lasting relationship. Keep communicating openly to make your bond even stronger.');
  } else if (aiAnalysis.personality.compatibilityScore < 70) {
    recommendations.push('There are some personality differences. Lean into open conversation, and understand and respect each other\'s individual traits.');
  }

  if (aiAnalysis.intimacy.score >= 85) {
    recommendations.push('Your photo shows a high level of intimacy — this natural, effortless warmth is worth cherishing.');
  } else if (aiAnalysis.intimacy.score < 70) {
    recommendations.push('Try adding more everyday interaction and shared moments to deepen your chemistry and closeness.');
  }

  // Extract suggestions from Chinese astrology analysis
  recommendations.push(...baziAnalysis.compatibility.suggestions);

  // Summary recommendation
  if (overallScore >= 80) {
    recommendations.push('All things considered, you are a wonderfully matched pair! Cherish this connection, nurture it with care, and a happy future awaits.');
  } else if (overallScore >= 70) {
    recommendations.push('You have a strong foundation of compatibility. Keep treating each other with sincerity and growing together — the future looks bright!');
  } else {
    recommendations.push('Your compatibility is moderate, but true love can transcend anything. With mutual love and acceptance, you can build your own kind of happiness.');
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
    recommendations,
  };
}
