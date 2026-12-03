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
    wuXing,
    dayGanWuXing,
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
export function calculateShengXiaoScore(sx1: ShengXiao, sx2: ShengXiao): number {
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

/**
 * 生肖关系（最佳 / 相冲 / 一般）—— 供 prose builder 本地化选句
 */
export type ShengXiaoRelation = 'best' | 'worst' | 'neutral';
export function getShengXiaoRelation(sx1: ShengXiao, sx2: ShengXiao): ShengXiaoRelation {
  const compat1 = SHENGXIAO_COMPATIBILITY[sx1];
  if (compat1.best.includes(sx2)) return 'best';
  if (compat1.worst.includes(sx2)) return 'worst';
  return 'neutral';
}

/**
 * 五行相生相克关系表（导出给 prose builder 复用）
 */
export const WUXING_SHENG: Record<WuXing, WuXing> = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' };
export const WUXING_KE: Record<WuXing, WuXing> = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' };

/**
 * 日干五行关系：一方生另一方 / 相克 / 同类 / 中性
 */
export type WuXingRelation = 'sheng1to2' | 'sheng2to1' | 'ke1to2' | 'ke2to1' | 'same' | 'neutral';
export function getWuXingRelation(dayGan1: WuXing, dayGan2: WuXing): WuXingRelation {
  if (WUXING_SHENG[dayGan1] === dayGan2) return 'sheng1to2';
  if (WUXING_SHENG[dayGan2] === dayGan1) return 'sheng2to1';
  if (WUXING_KE[dayGan1] === dayGan2) return 'ke1to2';
  if (WUXING_KE[dayGan2] === dayGan1) return 'ke2to1';
  if (dayGan1 === dayGan2) return 'same';
  return 'neutral';
}

/**
 * 某人五行统计中的主导（最多）五行
 */
export function getDominantWuXing(stats: WuXingStats): WuXing {
  return Object.entries(stats).sort((a, b) => b[1] - a[1])[0][0] as WuXing;
}

/**
 * 计算五行相生相克度
 */
function calculateWuXingScore(wuxing1: WuXingStats, wuxing2: WuXingStats, dayGan1: WuXing, dayGan2: WuXing): number {
  const sheng = WUXING_SHENG;
  const ke = WUXING_KE;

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
 * 计算天干地支合化度
 */
export function calculateGanZhiScore(siZhu1: SiZhu, siZhu2: SiZhu): number {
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
 * 计算双方八字匹配度（仅结构化分数；正文由 prose builder 按 locale 实时生成）
 */
export function calculateCompatibility(bazi1: BaziInfo, bazi2: BaziInfo): BaziCompatibility {
  const shengXiaoScore = calculateShengXiaoScore(bazi1.shengXiao, bazi2.shengXiao);
  const wuXingScore = calculateWuXingScore(bazi1.wuXing, bazi2.wuXing, bazi1.dayGanWuXing, bazi2.dayGanWuXing);
  const ganZhiScore = calculateGanZhiScore(bazi1.siZhu, bazi2.siZhu);

  // 综合得分（加权平均）
  const score = Math.round(shengXiaoScore * 0.3 + wuXingScore * 0.4 + ganZhiScore * 0.3);

  return {
    score,
    shengXiaoScore,
    wuXingScore,
    ganZhiScore,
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
