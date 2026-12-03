/**
 * 社会证明统计 API 路由
 * 返回「基数 + 真实分析计数」的总使用数量，供首页信任条展示。
 */

import { NextResponse } from 'next/server';
import { getAnalysisCount, STATS_BASE } from '@/lib/kv-store';

export const runtime = 'nodejs';
// 禁用缓存，确保每次请求拿到最新计数
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const count = STATS_BASE + (await getAnalysisCount());
    return NextResponse.json({ count });
  } catch (error) {
    // 读取失败时至少返回基数，保证首页展示不崩
    console.error('读取统计计数失败:', error);
    return NextResponse.json({ count: STATS_BASE });
  }
}
