/**
 * 八字计算与命理分析模块
 * 使用 lunar-javascript 库进行农历和八字计算
 */

import { Solar, Lunar } from 'lunar-javascript';
import {
  TianGan,
  DiZhi,
  WuXing,
  ShengXiao,
  SiZhu,
  WuXingStats,
  BaziInfo,
  BaziCompatibility,
  BaziAnalysisResult,
} from '@/types/bazi';

// 天干五行对应表
const TIANGAN_WUXING: Record<TianGan, WuXing> = {
  '甲': '木', '乙': '木',
  '丙': '火', '丁': '火',
  '戊': '土', '己': '土',
  '庚': '金', '辛': '金',
  '壬': '水', '癸': '水',
};

// 地支五行对应表
const DIZHI_WUXING: Record<DiZhi, WuXing> = {
  '子': '水', '丑': '土', '寅': '木', '卯': '木',
  '辰': '土', '巳': '火', '午': '火', '未': '土',
  '申': '金', '酉': '金', '戌': '土', '亥': '水',
};

// 地支对应生肖
const DIZHI_SHENGXIAO: Record<DiZhi, ShengXiao> = {
  '子': '鼠', '丑': '牛', '寅': '虎', '卯': '兔',
  '辰': '龙', '巳': '蛇', '午': '马', '未': '羊',
  '申': '猴', '酉': '鸡', '戌': '狗', '亥': '猪',
};

// 生肖相合相冲表（简化版）
const SHENGXIAO_COMPATIBILITY: Record<ShengXiao, { best: ShengXiao[]; worst: ShengXiao[] }> = {
  '鼠': { best: ['龙', '猴', '牛'], worst: ['马', '羊'] },
  '牛': { best: ['鼠', '蛇', '鸡'], worst: ['羊', '马', '狗'] },
  '虎': { best: ['马', '狗', '猪'], worst: ['猴', '蛇'] },
  '兔': { best: ['羊', '狗', '猪'], worst: ['鸡', '龙'] },
  '龙': { best: ['鼠', '猴', '鸡'], worst: ['狗', '兔', '龙'] },
  '蛇': { best: ['牛', '鸡'], worst: ['虎', '猪'] },
  '马': { best: ['虎', '羊', '狗'], worst: ['鼠', '牛'] },
  '羊': { best: ['兔', '马', '猪'], worst: ['牛', '鼠', '狗'] },
  '猴': { best: ['鼠', '龙'], worst: ['虎', '猪'] },
  '鸡': { best: ['牛', '龙', '蛇'], worst: ['兔', '鸡', '狗'] },
  '狗': { best: ['虎', '兔', '马'], worst: ['龙', '鸡', '牛'] },
  '猪': { best: ['兔', '羊', '虎'], worst: ['蛇', '猴', '猪'] },
};

/**
 * 计算单人八字信息
 */
export function calculateBazi(birthDate: Date, name?: string): BaziInfo {
  const solar = Solar.fromDate(birthDate);
  const lunar = solar.getLunar();

  // 获取八字
  const baZi = lunar.getEightChar();

  // 四柱
  const siZhu: SiZhu = {
    year: { gan: baZi.getYearGan() as TianGan, zhi: baZi.getYearZhi() as DiZhi },
    month: { gan: baZi.getMonthGan() as TianGan, zhi: baZi.getMonthZhi() as DiZhi },
    day: { gan: baZi.getDayGan() as TianGan, zhi: baZi.getDayZhi() as DiZhi },
    hour: { gan: baZi.getTimeGan() as TianGan, zhi: baZi.getTimeZhi() as DiZhi },
  };

  // 生肖（从年支推算）
  const shengXiao = DIZHI_SHENGXIAO[siZhu.year.zhi];

  // 计算五行统计
  const wuXing = calculateWuXingStats(siZhu);

  // 日干五行（代表本人）
  const dayGanWuXing = TIANGAN_WUXING[siZhu.day.gan];

  return {
    name,
    birthDate,
    siZhu,
    shengXiao,
    shengXiaoEn: SHENGXIAO_EN[shengXiao],
    wuXing,
    dayGanWuXing,
    dayGanWuXingEn: WUXING_EN[dayGanWuXing],
  };
}

/**
 * 计算五行统计
 */
function calculateWuXingStats(siZhu: SiZhu): WuXingStats {
  const stats: WuXingStats = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };

  // 统计天干地支的五行
  Object.values(siZhu).forEach(({ gan, zhi }) => {
    const ganWuXing = TIANGAN_WUXING[gan as TianGan];
    const zhiWuXing = DIZHI_WUXING[zhi as DiZhi];
    stats[ganWuXing]++;
    stats[zhiWuXing]++;
  });

  return stats;
}

/**
 * 计算生肖相合度
 */
function calculateShengXiaoScore(sx1: ShengXiao, sx2: ShengXiao): number {
  const compat1 = SHENGXIAO_COMPATIBILITY[sx1];

  if (sx1 === sx2) {
    // 同生肖，一般评分 60
    return 60;
  } else if (compat1.best.includes(sx2)) {
    // 最佳匹配
    return 90;
  } else if (compat1.worst.includes(sx2)) {
    // 相冲相害
    return 30;
  } else {
    // 一般匹配
    return 65;
  }
}

// Chinese zodiac English names
const SHENGXIAO_EN: Record<ShengXiao, string> = {
  '鼠': 'Rat', '牛': 'Ox', '虎': 'Tiger', '兔': 'Rabbit',
  '龙': 'Dragon', '蛇': 'Snake', '马': 'Horse', '羊': 'Goat',
  '猴': 'Monkey', '鸡': 'Rooster', '狗': 'Dog', '猪': 'Pig',
};

// Five elements English names
const WUXING_EN: Record<WuXing, string> = {
  '金': 'Metal', '木': 'Wood', '水': 'Water', '火': 'Fire', '土': 'Earth',
};

/**
 * Generate Chinese zodiac analysis text (English)
 */
function generateShengXiaoAnalysis(sx1: ShengXiao, sx2: ShengXiao): string {
  const compat1 = SHENGXIAO_COMPATIBILITY[sx1];
  const score = calculateShengXiaoScore(sx1, sx2);
  const e1 = SHENGXIAO_EN[sx1];
  const e2 = SHENGXIAO_EN[sx2];

  if (score >= 85) {
    return `${e1} and ${e2} are considered an excellent pairing in Chinese astrology — a natural match. ${compat1.best.includes(sx2) ? `${e1} and ${e2} are harmoniously aligned, ` : ''}bringing out the best in each other and building a bright future together.`;
  } else if (score >= 60) {
    return `${e1} and ${e2} are a decent pairing in Chinese zodiac compatibility. While not the most naturally aligned combination, genuine effort and communication can build a happy, lasting relationship.`;
  } else {
    return `${e1} and ${e2} have some traditional tension in Chinese astrology. ${compat1.worst.includes(sx2) ? 'This pairing may require more patience and adaptation. ' : ''}That said, real love transcends ancient charts — mutual respect and understanding can overcome any friction.`;
  }
}

/**
 * 计算五行相生相克度
 */
function calculateWuXingScore(wuxing1: WuXingStats, wuxing2: WuXingStats, dayGan1: WuXing, dayGan2: WuXing): number {
  // 五行相生相克关系
  const sheng: Record<WuXing, WuXing> = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' };
  const ke: Record<WuXing, WuXing> = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' };

  let score = 50; // 基础分

  // 日干相生相克（权重最高）
  if (sheng[dayGan1] === dayGan2 || sheng[dayGan2] === dayGan1) {
    score += 30; // 互相生
  } else if (ke[dayGan1] === dayGan2 || ke[dayGan2] === dayGan1) {
    score -= 20; // 互相克
  } else if (dayGan1 === dayGan2) {
    score += 10; // 同类
  }

  // 五行平衡度（互补性）
  const total1 = Object.values(wuxing1).reduce((a, b) => a + b, 0);
  const total2 = Object.values(wuxing2).reduce((a, b) => a + b, 0);

  let balanceBonus = 0;
  Object.keys(wuxing1).forEach((wx) => {
    const w = wx as WuXing;
    const ratio1 = wuxing1[w] / total1;
    const ratio2 = wuxing2[w] / total2;
    // 一方缺少的五行，另一方能补足，加分
    if ((ratio1 < 0.1 && ratio2 > 0.2) || (ratio2 < 0.1 && ratio1 > 0.2)) {
      balanceBonus += 5;
    }
  });

  score += balanceBonus;

  return Math.min(Math.max(score, 0), 100);
}

/**
 * Generate five elements analysis text (English)
 */
function generateWuXingAnalysis(wuxing1: WuXingStats, wuxing2: WuXingStats, dayGan1: WuXing, dayGan2: WuXing): string {
  const sheng: Record<WuXing, WuXing> = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' };
  const ke: Record<WuXing, WuXing> = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' };
  const d1 = WUXING_EN[dayGan1];
  const d2 = WUXING_EN[dayGan2];

  let analysis = `The two day-master elements are ${d1} and ${d2}. `;

  if (sheng[dayGan1] === dayGan2) {
    analysis += `${d1} nourishes ${d2} — one partner naturally supports and energizes the other, a harmonious and nurturing dynamic.`;
  } else if (sheng[dayGan2] === dayGan1) {
    analysis += `${d2} nourishes ${d1} — one partner naturally supports and energizes the other, a harmonious and nurturing dynamic.`;
  } else if (ke[dayGan1] === dayGan2) {
    analysis += `${d1} controls ${d2}, which can create some friction that calls for mutual understanding and patience.`;
  } else if (ke[dayGan2] === dayGan1) {
    analysis += `${d2} controls ${d1}, which can create some friction that calls for mutual understanding and patience.`;
  } else if (dayGan1 === dayGan2) {
    analysis += `Both share the ${d1} element — like-minded and prone to easy resonance.`;
  } else {
    analysis += `The elemental relationship is calm and well-suited for growing together.`;
  }

  // Analyze dominant elements
  const dominant1 = Object.entries(wuxing1).sort((a, b) => b[1] - a[1])[0][0] as WuXing;
  const dominant2 = Object.entries(wuxing2).sort((a, b) => b[1] - a[1])[0][0] as WuXing;
  analysis += ` One is strong in ${WUXING_EN[dominant1]}, the other in ${WUXING_EN[dominant2]} — each with distinct strengths.`;

  return analysis;
}

/**
 * 计算天干地支合化度
 */
function calculateGanZhiScore(siZhu1: SiZhu, siZhu2: SiZhu): number {
  // 天干合化：甲己合土、乙庚合金、丙辛合水、丁壬合木、戊癸合火
  const ganHe: Record<string, TianGan[]> = {
    '甲': ['己'], '己': ['甲'],
    '乙': ['庚'], '庚': ['乙'],
    '丙': ['辛'], '辛': ['丙'],
    '丁': ['壬'], '壬': ['丁'],
    '戊': ['癸'], '癸': ['戊'],
  };

  // 地支六合：子丑、寅亥、卯戌、辰酉、巳申、午未
  const zhiHe: Record<string, DiZhi[]> = {
    '子': ['丑'], '丑': ['子'],
    '寅': ['亥'], '亥': ['寅'],
    '卯': ['戌'], '戌': ['卯'],
    '辰': ['酉'], '酉': ['辰'],
    '巳': ['申'], '申': ['巳'],
    '午': ['未'], '未': ['午'],
  };

  let heCount = 0;
  let totalPairs = 0;

  // 检查各柱的天干地支是否合化
  const pillars = ['year', 'month', 'day', 'hour'] as const;
  pillars.forEach((pillar) => {
    const gan1 = siZhu1[pillar].gan;
    const gan2 = siZhu2[pillar].gan;
    const zhi1 = siZhu1[pillar].zhi;
    const zhi2 = siZhu2[pillar].zhi;

    totalPairs += 2;

    if (ganHe[gan1]?.includes(gan2)) heCount++;
    if (zhiHe[zhi1]?.includes(zhi2)) heCount++;
  });

  const score = 50 + (heCount / totalPairs) * 50;
  return Math.min(Math.max(score, 0), 100);
}

/**
 * Generate heavenly stems & earthly branches analysis text (English)
 */
function generateGanZhiAnalysis(siZhu1: SiZhu, siZhu2: SiZhu): string {
  const score = calculateGanZhiScore(siZhu1, siZhu2);

  if (score >= 80) {
    return 'Your birth charts align in several places, with the heavenly stems and earthly branches working in close harmony — a rare and auspicious match. The reading points to a deep bond and the ability to support each other through a lifetime together.';
  } else if (score >= 60) {
    return 'Your birth charts share some points of alignment and the overall configuration is sound. Not a flawless combination, but with care and effort you can build a happy, lasting union.';
  } else {
    return 'The alignment between your charts is moderate. Focus on communication and understanding in daily life, and let sincerity make up for any astrological gaps. The power of love can transcend it all.';
  }
}

/**
 * 计算双方八字匹配度
 */
export function calculateCompatibility(bazi1: BaziInfo, bazi2: BaziInfo): BaziCompatibility {
  // 计算各项分数
  const shengXiaoScore = calculateShengXiaoScore(bazi1.shengXiao, bazi2.shengXiao);
  const wuXingScore = calculateWuXingScore(bazi1.wuXing, bazi2.wuXing, bazi1.dayGanWuXing, bazi2.dayGanWuXing);
  const ganZhiScore = calculateGanZhiScore(bazi1.siZhu, bazi2.siZhu);

  // 综合得分（加权平均）
  const score = Math.round(shengXiaoScore * 0.3 + wuXingScore * 0.4 + ganZhiScore * 0.3);

  // 生成分析文字
  const shengXiaoAnalysis = generateShengXiaoAnalysis(bazi1.shengXiao, bazi2.shengXiao);
  const wuXingAnalysis = generateWuXingAnalysis(bazi1.wuXing, bazi2.wuXing, bazi1.dayGanWuXing, bazi2.dayGanWuXing);
  const ganZhiAnalysis = generateGanZhiAnalysis(bazi1.siZhu, bazi2.siZhu);

  let overallAnalysis = '';
  if (score >= 85) {
    overallAnalysis = 'Congratulations! From a Chinese astrology perspective, you are a natural match with exceptional affinity. Your zodiac signs, five elements, and heavenly stems & earthly branches all show a high degree of harmony and complementarity. Cherish this rare connection and build a beautiful future together!';
  } else if (score >= 70) {
    overallAnalysis = 'From a Chinese astrology perspective, your pairing is a strong one. Not flawless, but deeply harmonious overall, with a solid foundation for lasting growth. With care and effort, you can build a life together.';
  } else if (score >= 55) {
    overallAnalysis = 'From a Chinese astrology perspective, your pairing is above average. There are strengths as well as areas that need adjustment, but overall this is a relationship that can grow and last. Communicate openly and lean into each other\'s strengths.';
  } else {
    overallAnalysis = 'From a Chinese astrology perspective, your pairing comes with some challenges. But remember — astrology is only a reference. True love transcends it all. With sincerity and mutual acceptance, you can overcome any obstacle and find happiness together.';
  }

  // Generate suggestions
  const suggestions: string[] = [];
  if (shengXiaoScore < 60) {
    suggestions.push('There is some zodiac tension — consider harmonizing your shared space with complementary colors and meaningful objects.');
  }
  if (wuXingScore < 60) {
    suggestions.push('The five elements could be better balanced — clothing colors and accessories can help harmonize and strengthen your combined energy.');
  }
  if (ganZhiScore < 60) {
    suggestions.push('Chart alignment is moderate — choosing meaningful dates for important milestones can help strengthen the relationship.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Your charts align beautifully — keep treating each other with sincerity and happiness will follow.');
    suggestions.push('Lean into the moments when you both feel energized and aligned; they are your strongest foundation.');
  }

  return {
    score,
    shengXiaoScore,
    wuXingScore,
    ganZhiScore,
    analysis: {
      shengXiao: shengXiaoAnalysis,
      wuXing: wuXingAnalysis,
      ganZhi: ganZhiAnalysis,
      overall: overallAnalysis,
    },
    suggestions,
  };
}

/**
 * 完整的八字分析（双方）
 */
export function analyzeBazi(
  person1Date: Date,
  person2Date: Date,
  person1Name?: string,
  person2Name?: string
): BaziAnalysisResult {
  const person1 = calculateBazi(person1Date, person1Name);
  const person2 = calculateBazi(person2Date, person2Name);
  const compatibility = calculateCompatibility(person1, person2);

  return {
    person1,
    person2,
    compatibility,
  };
}
