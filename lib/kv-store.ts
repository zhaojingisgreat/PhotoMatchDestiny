/**
 * 分析结果存储模块（Vercel KV）
 *
 * 用 sessionId 作为键存储完整分析结果，TTL 7 天。
 * 这样分享链接只需携带 sessionId，不再依赖超长的 URL query 参数。
 */

import { kv } from '@vercel/kv';
import { OverallResult } from '@/types/analysis';

// 结果保存时长：7 天
const RESULT_TTL_SECONDS = 7 * 24 * 60 * 60;

function resultKey(sessionId: string): string {
  return `result:${sessionId}`;
}

/**
 * 保存分析结果到 KV
 */
export async function saveResult(result: OverallResult): Promise<void> {
  await kv.set(resultKey(result.sessionId), result, { ex: RESULT_TTL_SECONDS });
}

/**
 * 根据 sessionId 读取分析结果，不存在时返回 null
 */
export async function getResult(sessionId: string): Promise<OverallResult | null> {
  const result = await kv.get<OverallResult>(resultKey(sessionId));
  return result ?? null;
}
