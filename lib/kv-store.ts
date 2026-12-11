/**
 * 分析结果存储模块（Vercel KV）
 *
 * 用 sessionId 作为键存储完整分析结果，TTL 7 天。
 * 这样分享链接只需携带 sessionId，不再依赖超长的 URL query 参数。
 */

import { kv } from '@vercel/kv';
import { OverallResult } from '@/types/analysis';
import { SoloResult } from '@/types/solo';

// 结果保存时长：7 天
const RESULT_TTL_SECONDS = 7 * 24 * 60 * 60;

// 社会证明起始基数：真实计数之上叠加此数，冷启动期数字不难看（可按需调整）
export const STATS_BASE = 1288;

// 真实分析计数的 KV 键
const STATS_COUNT_KEY = 'stats:analyses:count';

// KV 是否已配置（缺少环境变量时安全降级，避免拖垮核心分析流程）
function isKvConfigured(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

function resultKey(sessionId: string): string {
  return `result:${sessionId}`;
}

/**
 * 保存分析结果到 KV
 */
export async function saveResult(result: OverallResult): Promise<void> {
  if (!isKvConfigured()) {
    console.warn('⚠️ KV 未配置（缺少 KV_REST_API_URL / KV_REST_API_TOKEN），跳过保存');
    return;
  }
  await kv.set(resultKey(result.sessionId), result, { ex: RESULT_TTL_SECONDS });
}

/**
 * 根据 sessionId 读取分析结果，不存在时返回 null
 */
export async function getResult(sessionId: string): Promise<OverallResult | null> {
  if (!isKvConfigured()) {
    console.warn('⚠️ KV 未配置，无法读取结果');
    return null;
  }
  const result = await kv.get<OverallResult>(resultKey(sessionId));
  return result ?? null;
}

/**
 * 分析完成计数 +1（社会证明用）。
 * KV 未配置或失败时静默跳过，绝不阻断核心分析流程。
 */
export async function incrementAnalysisCount(): Promise<void> {
  if (!isKvConfigured()) return;
  try {
    await kv.incr(STATS_COUNT_KEY);
  } catch (error) {
    console.error('计数 incr 失败:', error);
  }
}

/**
 * 读取真实分析计数（不含基数）。KV 未配置时返回 0。
 */
export async function getAnalysisCount(): Promise<number> {
  if (!isKvConfigured()) return 0;
  const count = await kv.get<number>(STATS_COUNT_KEY);
  return count ?? 0;
}

// ── 单人「正缘画像」结果（独立 key 前缀，7 天 TTL）─────────────────────

function soloResultKey(sessionId: string): string {
  return `solo:result:${sessionId}`;
}

/**
 * 保存单人结果到 KV
 */
export async function saveSoloResult(result: SoloResult): Promise<void> {
  if (!isKvConfigured()) {
    console.warn('⚠️ KV 未配置，跳过保存单人结果');
    return;
  }
  await kv.set(soloResultKey(result.sessionId), result, { ex: RESULT_TTL_SECONDS });
}

/**
 * 按 sessionId 读取单人结果，不存在时返回 null
 */
export async function getSoloResult(sessionId: string): Promise<SoloResult | null> {
  if (!isKvConfigured()) {
    console.warn('⚠️ KV 未配置，无法读取单人结果');
    return null;
  }
  const result = await kv.get<SoloResult>(soloResultKey(sessionId));
  return result ?? null;
}

/**
 * 读取-修改-写回单人结果（画像/视频状态、解锁状态等局部更新）。
 * 单人自助场景，不做校验级锁；并发轮询偶有覆盖风险可接受。
 */
export async function updateSoloResult(
  sessionId: string,
  patch: (current: SoloResult) => SoloResult
): Promise<SoloResult | null> {
  if (!isKvConfigured()) return null;
  const current = await getSoloResult(sessionId);
  if (!current) return null;
  const next = patch(current);
  await saveSoloResult(next);
  return next;
}
