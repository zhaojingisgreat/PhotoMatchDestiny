/**
 * 单人结果读取。
 *
 * 一期九宫格全部直接展示，原样返回 KV 中的完整结果；
 * portrait.dataUri（数百 KB 的 base64）剔除，图片走独立 GET 路由。
 */

import { NextResponse } from 'next/server';
import { getSoloResult } from '@/lib/kv-store';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  if (!sessionId) {
    return NextResponse.json({ error: '缺少 sessionId' }, { status: 400 });
  }

  try {
    const result = await getSoloResult(sessionId);
    if (!result) {
      return NextResponse.json({ error: '结果不存在或已过期' }, { status: 404 });
    }
    return NextResponse.json({
      ...result,
      portrait: { ...result.portrait, dataUri: undefined },
    });
  } catch (error) {
    console.error('读取单人结果失败:', error);
    return NextResponse.json({ error: '读取结果失败，请稍后重试' }, { status: 500 });
  }
}
