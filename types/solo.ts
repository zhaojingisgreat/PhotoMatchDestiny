/**
 * 单人「正缘画像」类型定义
 *
 * 设计稿见 types/solo.ts 需求（产品设计 §9.2 的落地简化版）：
 * - 原文照片永不落库、永不进生图；input 只记录出生信息与偏好。
 * - 九宫格固定 9 条，key 唯一且有序；free / unlock 字段为历史兼容保留
 *   （一期九格全部直接展示，不再有锁）。
 * - 画像/视频状态独立记录，前端轮询驱动。
 */

import type { Locale } from '@/lib/i18n/config';

export type SoloCellKey =
  | 'age'
  | 'personality'
  | 'career'
  | 'timing'
  | 'encounter'
  | 'compatibility'
  | 'firstMoment'
  | 'cautions'
  | 'marriedLife';

/** 九宫格顺序（Ⅰ–Ⅸ），服务端强制以此为准 */
export const SOLO_CELL_ORDER: SoloCellKey[] = [
  'age',
  'personality',
  'career',
  'timing',
  'encounter',
  'compatibility',
  'firstMoment',
  'cautions',
  'marriedLife',
];

export const SOLO_ROMANS = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ'] as const;

export type SoloBasisKey = 'face' | 'bazi' | 'zodiac' | 'ai';

export type PartnerGender = 'male' | 'female';

/** @deprecated 旧四风格偏好；新表单用 StylePreference，保留仅为存量 KV 兼容 */
export type VibePref = 'artistic' | 'sporty' | 'mature' | 'polished';

/** 用户选择的偏好（新管线）：五档外貌风格 + 文化背景 */
export type StylePreference =
  | 'warm_gentle'
  | 'mature_elegant'
  | 'sunny_energetic'
  | 'intellectual'
  | 'surprise';

export type CulturalStyle = 'east_asian' | 'european' | 'no_preference';

/**
 * Stage 1：照片可观察视觉风格分析。
 * 只记录可见信息，不推断脸型/年龄/民族/性格等难以可靠判断的属性；
 * 字段一律英文，作为 Stage 2 的 visual_reference 输入（绝不把原图传给生图模型）。
 */
export interface PhotoStyle {
  photoQuality: string;
  presentation: string;
  hairStyle: string;
  clothingStyle: string;
  expression: string;
  overallAesthetic: string;
  imageStyleReference: string;
  confidence: string;
  warnings: string[];
}

/**
 * Stage 2：虚构匹配对象画像。
 * 与 imagePrompt 分开保存：未来换生图模型只改 Stage 3 模板，不动匹配逻辑。
 */
export interface CharacterProfile {
  /** 展示名，按报告语言写出；其余字段一律英文（供生图模板） */
  name: string;
  age: number;
  gender: PartnerGender;
  appearance: string;
  hair: string;
  clothing: string;
  visualStyle: string;
  personalityTheme: string;
  portraitScene: string;
}

export interface SoulmateProfile {
  character: CharacterProfile;
  /** Stage 2 文本模型产出的英文 image prompt（Stage 3 以 character 字段为准重建模板） */
  imagePrompt: string;
  negativeConstraints: string[];
  /** 每次生成的随机种子，用于「重新生成」时换一张不同的脸 */
  seed: string;
  model: string;
  promptVersion: string;
  generatedAt: string;
}

/** 单格内容 */
export interface SoloCell {
  key: SoloCellKey;
  roman: string;
  /** 卡面标题（LLM 按生成语言写出） */
  title: string;
  /** 锁定态半句引子（≤ 40 字） */
  teaser: string;
  /** 解锁后正文（60–120 字 / 西文 40–80 词） */
  body: string;
  /** 金句 */
  quote: string;
  basis: SoloBasisKey[];
  /** 仅 ① ② 为 true，服务端强制覆盖 */
  free: boolean;
}

/**
 * 旧的「结构化长相规格」。新管线用 CharacterProfile + SoulmateProfile，
 * 该字段仅为存量 KV 记录兼容保留（新分析不再生成）。
 */
export interface AppearanceSpec {
  gender: PartnerGender;
  ageRange: [number, number];
  face: string;
  eyes: string;
  hair: string;
  skin: string;
  build: string;
  style: string;
  outfit: string;
  setting: string;
  palette: string;
  vibe: string[];
}

export interface SoloAnalysisHero {
  /** 画像下方气质标签，3 个 */
  vibeTraits: string[];
  ageRange: [number, number];
}

/** 引擎快照（八字/生肖确定性信号，排查与月报复用） */
export interface SoloEngineSnapshot {
  baziBrief: string;
  peachWindows: string[];
}

export interface SoloAnalysis {
  hero: SoloAnalysisHero;
  /** Stage 1 照片视觉风格（存量记录可能没有） */
  photoStyle?: PhotoStyle;
  /** @deprecated 旧即梦管线产物；新记录不再生成 */
  appearanceSpec?: AppearanceSpec;
  cells: SoloCell[];
  engine: SoloEngineSnapshot;
  meta: { model: string; promptVersion: string; generatedAt: string };
}

export type PortraitStatus = 'pending' | 'submitting' | 'ready' | 'failed';

export interface PortraitState {
  status: PortraitStatus;
  /** 前端展示地址：/api/solo/portrait/[sessionId]/image */
  url?: string;
  /** 生成图（JPEG data URI），KV 内保存；对客户端响应时剔除 */
  dataUri?: string;
  /** 旧即梦管线的轮询任务 id */
  taskId?: string;
  attempts: number;
  updatedAt: string;
}

export type SoloVideoStatus =
  | 'none'
  | 'submitting'
  | 'queued'
  | 'running'
  | 'succeeded'
  | 'failed'
  | 'expired';

export interface SoloVideoState {
  status: SoloVideoStatus;
  taskId?: string;
  url?: string;
  /** 视频 URL 有效期（即梦/Seedance 产物 24h 过期） */
  urlExpiresAt?: string;
  updatedAt: string;
}

export interface SoloResult {
  sessionId: string;
  createdAt: string;
  locale: Locale;
  input: {
    birthDate: string;
    birthTime?: string;
    gender: PartnerGender;
    /** 用户选择的伴侣年龄区间（默认用户年龄 ±5，下限 21） */
    ageRange?: [number, number];
    culturalStyle?: CulturalStyle;
    stylePreference?: StylePreference;
    /** @deprecated 存量记录 */
    vibe?: VibePref;
  };
  analysis: SoloAnalysis;
  /** Stage 2 产出的画像（结果页异步生成，可「重新生成」覆盖） */
  soulmate?: SoulmateProfile;
  portrait: PortraitState;
  video: SoloVideoState;
  unlock: { shared: boolean };
}
