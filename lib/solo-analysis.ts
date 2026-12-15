/**
 * 单人「正缘画像」分析：视觉 LLM + 八字/生肖引擎快照
 *
 * 流程：计算确定性引擎信号 → 拼 prompt（含用户偏好与照片风格指令）
 * → 调万界视觉 LLM（严格 JSON：hero + photoStyle + 九宫格）
 * → 去 fence + zod 校验 → 服务端强制九宫格顺序/罗马数字/free 标记/年龄区间
 * → 失败重试 1 次 → 仍失败用兜底文案。
 */

import { z } from 'zod';
import { Solar } from 'lunar-javascript';
import { calculateBazi } from './bazi-calculation';
import { calculateZodiac } from './zodiac-calculation';
import { buildSoloReportPrompt, REPORT_PROMPT_VERSION } from './solo-prompts';
import { SOLO_CELL_ORDER, SOLO_ROMANS } from '@/types/solo';
import type {
  CulturalStyle,
  PartnerGender,
  PhotoStyle,
  SoloAnalysis,
  SoloCell,
  SoloCellKey,
  SoloEngineSnapshot,
  StylePreference,
} from '@/types/solo';
import type { Locale } from '@/lib/i18n/config';

// 桃花支：申子辰见酉、寅午戌见卯、巳酉丑见午、亥卯未见子
const PEACH_BRANCH: Record<string, string> = {
  申: '酉', 子: '酉', 辰: '酉',
  寅: '卯', 午: '卯', 戌: '卯',
  巳: '午', 酉: '午', 丑: '午',
  亥: '子', 卯: '子', 未: '子',
};

/**
 * 计算引擎快照：日主 / 年干支 / 生肖 / 桃花窗口（未来 3 年内的桃花年与月份）
 */
export function buildEngineSnapshot(birth: Date): SoloEngineSnapshot {
  const bazi = calculateBazi(birth);
  const zodiac = calculateZodiac(birth);

  const yearGanZhi = `${bazi.siZhu.year.gan}${bazi.siZhu.year.zhi}`;
  const dayMaster = `${bazi.siZhu.day.gan}${bazi.dayGanWuXing}`;
  const peachBranch = PEACH_BRANCH[bazi.siZhu.year.zhi] ?? '';

  // 未来 3 个自然年内的桃花年（流年地支 = 桃花支）
  const peachWindows: string[] = [];
  const startYear = new Date().getFullYear();
  for (let y = startYear; y <= startYear + 3 && peachWindows.length < 2; y++) {
    // 取该年阳历 6 月 1 日（已过春节）的流年地支
    const yearZhi = Solar.fromDate(new Date(y, 5, 1)).getLunar().getEightChar().getYearZhi();
    if (peachBranch && yearZhi === peachBranch) {
      peachWindows.push(`${y} 年桃花年（${y}-03 ~ ${y}-06 前后最旺）`);
    }
  }
  if (peachWindows.length === 0) {
    const y = startYear + 1;
    peachWindows.push(`${y} 年上下为流年桃花窗口`);
  }

  const baziBrief = `年柱 ${yearGanZhi} · 生肖 ${bazi.shengXiao} · 日主 ${dayMaster} · 主导五行 ${bazi.dayGanWuXing} · 星座 ${zodiac.sign}（${zodiac.element}）`;

  return { baziBrief, peachWindows };
}

// ── LLM 输出 zod 校验 ────────────────────────────────────────────────

const photoStyleSchema = z.object({
  photo_quality: z.string(),
  visible_style: z.object({
    presentation: z.string(),
    hair_style: z.string(),
    clothing_style: z.string(),
    expression: z.string(),
    overall_aesthetic: z.string(),
  }),
  image_style_reference: z.string(),
  confidence: z.string(),
  warnings: z.array(z.string()).default([]),
});

const cellSchema = z.object({
  key: z.string(),
  title: z.string(),
  teaser: z.string(),
  body: z.string(),
  quote: z.string(),
  basis: z.array(z.string()).default([]),
});

const reportSchema = z.object({
  hero: z.object({
    vibeTraits: z.array(z.string()).default([]),
    ageRange: z.tuple([z.number(), z.number()]),
  }),
  photoStyle: photoStyleSchema,
  cells: z.array(cellSchema),
});

type LlmReport = z.infer<typeof reportSchema>;

const VALID_BASIS = new Set(['face', 'bazi', 'zodiac', 'ai']);

/** LLM snake_case 照片风格 → 内部 camelCase */
function toPhotoStyle(raw: z.infer<typeof photoStyleSchema>): PhotoStyle {
  const s = raw.visible_style;
  return {
    photoQuality: raw.photo_quality,
    presentation: s.presentation,
    hairStyle: s.hair_style,
    clothingStyle: s.clothing_style,
    expression: s.expression,
    overallAesthetic: s.overall_aesthetic,
    imageStyleReference: raw.image_style_reference,
    confidence: raw.confidence,
    warnings: raw.warnings.slice(0, 3),
  };
}

/**
 * 把 LLM 输出规整为确定的九宫格：顺序、key、罗马数字、free 以服务端为准，
 * 并补齐缺失字段（以兜底文案填空）；年龄区间服务端夹到用户选择范围内。
 */
function normalizeReport(
  raw: LlmReport,
  gender: PartnerGender,
  locale: Locale,
  ageRange: [number, number]
): SoloAnalysis {
  const byKey = new Map<string, z.infer<typeof cellSchema>>();
  for (const c of raw.cells) {
    if (!byKey.has(c.key) && (SOLO_CELL_ORDER as string[]).includes(c.key)) {
      byKey.set(c.key, c);
    }
  }

  const fallback = fallbackCells(locale);
  const cells: SoloCell[] = SOLO_CELL_ORDER.map((key, i) => {
    const src = byKey.get(key) ?? fallback[key];
    return {
      key,
      roman: SOLO_ROMANS[i],
      title: src.title || fallback[key].title,
      teaser: src.teaser || fallback[key].teaser,
      body: src.body || fallback[key].body,
      quote: src.quote || fallback[key].quote,
      basis: (src.basis as string[]).filter((b) => VALID_BASIS.has(b)).slice(0, 2) as SoloCell['basis'],
      free: i < 2,
    };
  });
  // 至少给每格一个依据，避免空标签
  for (const c of cells) if (c.basis.length === 0) c.basis = ['ai'];

  return {
    hero: {
      vibeTraits: raw.hero.vibeTraits.slice(0, 3),
      ageRange: clampAgeRange(raw.hero.ageRange, ageRange),
    },
    photoStyle: toPhotoStyle(raw.photoStyle),
    cells,
    engine: { baziBrief: '', peachWindows: [] }, // 由调用方覆盖
    meta: { model: '', promptVersion: '', generatedAt: '' }, // 由调用方覆盖
  };
}

/** 把期望区间夹进用户选择的范围 [lo, hi] */
function clampAgeRange(range: [number, number], bounds: [number, number]): [number, number] {
  const lo = Math.min(Math.max(Math.round(range[0]), bounds[0]), bounds[1]);
  const hi = Math.min(Math.max(Math.round(range[1]), lo), bounds[1]);
  return [lo, hi];
}

/** 由生日计算周岁（按当前日期） */
export function userAgeFromBirth(birth: Date, now: Date = new Date()): number {
  let age = now.getFullYear() - birth.getFullYear();
  const monthDelta = now.getMonth() - birth.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < birth.getDate())) age--;
  return Math.max(16, age);
}

/**
 * 用户选择的伴侣年龄区间（任务书：21+ 成年人）。
 * 缺省按用户年龄 ±5；夹到 [21, 63]，且跨度不超过 15 年。
 */
export function normalizeAgeRange(
  range: [number, number] | undefined,
  userAge: number
): [number, number] {
  const fallback: [number, number] = [Math.max(21, userAge - 5), Math.max(21, userAge + 5)];
  const src =
    range && Number.isFinite(range[0]) && Number.isFinite(range[1]) && range[0] <= range[1]
      ? range
      : fallback;
  const lo = Math.min(Math.max(Math.round(src[0]), 21), 58);
  const hi = Math.min(Math.max(Math.round(src[1]), lo), Math.min(lo + 15, 63));
  return [lo, hi];
}

/** 去掉 markdown fence 后解析 JSON */
function parseJsonLoose(text: string): unknown {
  const trimmed = text.trim();
  let jsonText = trimmed;
  if (trimmed.startsWith('```')) {
    const match = trimmed.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
    if (match) jsonText = match[1].trim();
  } else {
    // 有些模型会在 JSON 前后加一句话，截取首个 { 到末个 }
    const start = jsonText.indexOf('{');
    const end = jsonText.lastIndexOf('}');
    if (start >= 0 && end > start) jsonText = jsonText.slice(start, end + 1);
  }
  return JSON.parse(jsonText);
}

async function callVisionLLM(
  imageBuffer: Buffer,
  mimeType: string,
  prompt: string,
  engine: SoloEngineSnapshot,
  timeoutMs: number
): Promise<string> {
  const apiKey = process.env.WANJIE_API_KEY || '';
  const baseURL = process.env.WANJIE_BASE_URL || 'https://maas-openapi.wanjiedata.com/api';
  const model = process.env.WANJIE_MODEL || 'deepseek-v4.1-flash-1017';

  const response = await fetch(`${baseURL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    // 跨境线路偶发挂起：单次请求设上限，超时由外层预算逻辑兜底（走兜底文案）
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      model,
      max_tokens: 6000,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBuffer.toString('base64')}` } },
            {
              type: 'text',
              text:
                `${prompt}\n\n## Birth-chart snapshot (deterministic engine signal)\n${engine.baziBrief}\nPeach-blossom windows: ${engine.peachWindows.join('；')}\nUse these signals to ground the timing and age cells.`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`LLM request failed: ${response.status} - ${err}`);
  }
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || '';
  if (!text) throw new Error('LLM returned an empty response');
  return text;
}

export interface SoloAnalyzeInput {
  imageBuffer: Buffer;
  mimeType: string;
  birth: Date;
  gender: PartnerGender;
  /** 用户选择的伴侣年龄区间；缺省按用户年龄 ±5（下限 21） */
  ageRange?: [number, number];
  culturalStyle?: CulturalStyle;
  stylePreference?: StylePreference;
  locale: Locale;
}

/**
 * 主入口：返回完整 SoloAnalysis（画像与视频状态不在此处管理）。
 * Stage 1 照片风格分析与九宫格共用同一次视觉调用，控制成本。
 */
export async function analyzeSolo(input: SoloAnalyzeInput): Promise<SoloAnalysis> {
  const engine = buildEngineSnapshot(input.birth);
  const ageRange = normalizeAgeRange(input.ageRange, userAgeFromBirth(input.birth));
  const culturalStyle = input.culturalStyle ?? 'no_preference';
  const stylePreference = input.stylePreference ?? 'surprise';
  const prompt = buildSoloReportPrompt({
    locale: input.locale,
    gender: input.gender,
    ageRange,
    culturalStyle,
    stylePreference,
  });
  const model = process.env.WANJIE_MODEL || 'deepseek-v4.1-flash-1017';

  // 路由 maxDuration 为 300s：总预算留 30s 余量，单次请求上限 150s。
  // 跨境线路慢时宁可少重试，也要保证函数在被杀之前返回（最坏走兜底文案）。
  const deadline = Date.now() + 270_000;

  let report: LlmReport | null = null;
  // 最多两次尝试（失败重试 1 次），但剩余预算不足 20s 时不再重试
  for (let attempt = 0; attempt < 2 && !report; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining < 20_000) break;
    try {
      const text = await callVisionLLM(
        input.imageBuffer,
        input.mimeType,
        prompt,
        engine,
        Math.min(150_000, remaining)
      );
      const parsed = reportSchema.parse(parseJsonLoose(text));
      if (parsed.cells.length < 6) throw new Error('Too few cells in LLM response');
      report = parsed;
    } catch (error) {
      console.error(`单人分析第 ${attempt + 1} 次尝试失败:`, error);
    }
  }

  const base: SoloAnalysis = report
    ? normalizeReport(report, input.gender, input.locale, ageRange)
    : fallbackAnalysis(input.locale, ageRange);

  return {
    ...base,
    engine,
    meta: {
      model,
      promptVersion: REPORT_PROMPT_VERSION,
      generatedAt: new Date().toISOString(),
    },
  };
}

// ── 兜底文案（LLM 完全失败时仍能出页）──────────────────────────────

function fallbackCells(locale: Locale): Record<SoloCellKey, z.infer<typeof cellSchema>> {
  const zh = locale === 'zh';
  const cells: Record<string, { title: string; teaser: string; body: string; quote: string }> = zh
    ? {
        age: { title: '他比你大', teaser: '夫妻宫见印，缘分多半比你年长……', body: '比你大 2–5 岁，出生年份落在你之后的一段时光里。年长的分量，让你在关系里可以安心被接住。', quote: '不是同龄人，是能接住你的人。' },
        personality: { title: '安静，但有主见', teaser: '他话不多，却记得你说过的每件小事……', body: '关键词：温和、克制、心里有数。关系里先低头的往往是他——不是因为他错，而是更怕你难过。', quote: '他不热闹，却让你安心。' },
        career: { title: '他大概做什么', teaser: '偏专业与稳定的行业，日子过得不惊艳……', body: '偏技术、金融或专业服务；作息规律，有一项坚持多年的运动，朋友圈干净，少有无效应酬。', quote: '不惊艳的日子，刚好装得下你。' },
        timing: { title: '桃花什么时候开', teaser: '未来 12–24 个月，是主窗口……', body: '未来一两年内流月走桃花，朋友突然牵的线最值得留意。你以为还早，其实已经在路上。', quote: '他已经在路上了。' },
        encounter: { title: '你们会在哪里遇见', teaser: '不是远方，是你每天都走的那条路……', body: '最可能：朋友聚会或婚礼；其次：工作往来与通勤动线；再次：兴趣社群或运动场馆。方位偏东南。', quote: '就在你常走的那条路上。' },
        compatibility: { title: '匹配度分析', teaser: '性格互补，节奏相近，冲突能收场……', body: '综合契合度高：性格上一个静一个明，生活节奏相近，价值观底层一致，冲突时都愿意先退一步。', quote: '合的不是表面，是底层节奏。' },
        firstMoment: { title: '第一次心动', teaser: '某个再普通不过的瞬间，你忽然愣了一下……', body: '一个平常的傍晚，他递来一件小事，你抬头的瞬间忽然愣住——那一刻你隐约知道，有什么开始了。', quote: '心动往往无声。' },
        cautions: { title: '在一起以后', teaser: '一个小雷区，和一条保鲜建议……', body: '雷区是都把情绪藏得深；建议是每周留一个只属于你们的夜晚，把话说出口。', quote: '把话说出口，就是保鲜。' },
        marriedLife: { title: '婚后生活预测', teaser: '钱怎么花，家务怎么分，十年后的一个周末……', body: '钱上他管规划你管感受，家务按擅长分工，冲突以冷静收场。十年后的周末，是两个人的早午餐与散步。', quote: '把日子过成两个人的样子。' },
      }
    : {
        age: { title: 'Slightly older', teaser: 'The stars say your match leans a little older…', body: 'Two to five years older than you, steady and grounded. That quiet maturity gives you room to be held.', quote: 'Not a peer — someone who catches you.' },
        personality: { title: 'Quiet, but sure', teaser: 'Few words, yet every word you say is kept…', body: 'Gentle, composed, quietly certain. In conflict, they bow first — not because they are wrong, but because your hurt weighs more.', quote: 'Not loud, but steadying.' },
        career: { title: 'What they do', teaser: 'Steady, professional, quietly accomplished…', body: 'Likely tech, finance or professional services — regular hours, one sport they have kept for years, a small clean circle.', quote: 'An unremarkable life that fits you.' },
        timing: { title: 'When romance blooms', teaser: 'The next 12–24 months are your main window…', body: 'Peach-blossom months light up within a year or two. Watch for a friend’s sudden introduction.', quote: 'They are already on the way.' },
        encounter: { title: 'Where you meet', teaser: 'Not far away — on a road you walk daily…', body: 'Most likely a gathering or wedding; then work and commute routes; then a hobby group. Your direction leans southeast.', quote: 'Right on your usual road.' },
        compatibility: { title: 'How you fit', teaser: 'Complementary natures, matching rhythm…', body: 'High overall fit: one quiet, one bright; similar pace; aligned values; both willing to step back first in a conflict.', quote: 'You fit at the level of rhythm.' },
        firstMoment: { title: 'The first flutter', teaser: 'An ordinary instant when you suddenly pause…', body: 'A plain evening, a small gesture from them — you look up and freeze for a beat. Something has quietly begun.', quote: 'Hearts race in silence.' },
        cautions: { title: 'Once together', teaser: 'One small pitfall, one tip to keep it fresh…', body: 'The pitfall: you both hide feelings too well. The tip: keep one night a week that belongs only to you, and say it out loud.', quote: 'Saying it is what keeps it.' },
        marriedLife: { title: 'Married life', teaser: 'How you spend, divide chores, a weekend ten years on…', body: 'They plan the money, you feel it. Chores by strength, conflict resolved calmly. Ten years on: brunch and a long walk, just you two.', quote: 'A life shaped like the two of you.' },
      };

  const out = {} as Record<SoloCellKey, z.infer<typeof cellSchema>>;
  for (const key of SOLO_CELL_ORDER) {
    out[key] = {
      key,
      title: cells[key].title,
      teaser: cells[key].teaser,
      body: cells[key].body,
      quote: cells[key].quote,
      basis: ['ai'],
    };
  }
  return out;
}

/** 兜底照片风格（视觉调用失败时 Stage 2 仍可运行） */
export const FALLBACK_PHOTO_STYLE: PhotoStyle = {
  photoQuality: 'medium',
  presentation: 'natural',
  hairStyle: 'natural hairstyle',
  clothingStyle: 'casual',
  expression: 'gentle smile',
  overallAesthetic: 'warm and understated',
  imageStyleReference: 'natural lifestyle portrait',
  confidence: 'low',
  warnings: [],
};

function fallbackAnalysis(locale: Locale, ageRange: [number, number]): SoloAnalysis {
  const cellsMap = fallbackCells(locale);
  const cells: SoloCell[] = SOLO_CELL_ORDER.map((key, i) => ({
    ...cellsMap[key],
    key,
    roman: SOLO_ROMANS[i],
    free: i < 2,
  })) as SoloCell[];

  return {
    hero: {
      vibeTraits: locale === 'zh' ? ['温和', '干净', '有分寸'] : ['gentle', 'clean', 'composed'],
      ageRange: clampAgeRange([ageRange[0] + 1, ageRange[0] + 3], ageRange),
    },
    photoStyle: FALLBACK_PHOTO_STYLE,
    cells,
    engine: { baziBrief: '', peachWindows: [] },
    meta: { model: '', promptVersion: REPORT_PROMPT_VERSION, generatedAt: new Date().toISOString() },
  };
}
