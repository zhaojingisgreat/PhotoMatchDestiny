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
export type VibePref = 'artistic' | 'sporty' | 'mature' | 'polished';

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
 * LLM 产出的「结构化长相规格」，是生图 prompt 的唯一来源。
 * 字段一律英文，便于拼装即梦 prompt；不包含任何用户照片信息。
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
  appearanceSpec: AppearanceSpec;
  cells: SoloCell[];
  engine: SoloEngineSnapshot;
  meta: { model: string; promptVersion: string; generatedAt: string };
}

export type PortraitStatus = 'pending' | 'submitting' | 'ready' | 'failed';

export interface PortraitState {
  status: PortraitStatus;
  url?: string;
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
    vibe?: VibePref;
  };
  analysis: SoloAnalysis;
  portrait: PortraitState;
  video: SoloVideoState;
  unlock: { shared: boolean };
}
