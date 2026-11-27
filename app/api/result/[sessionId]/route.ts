/**
 * 结果读取 API 路由
 * 根据 sessionId 从 KV 中读取已保存的分析结果，供分享链接使用。
 */

import { NextResponse } from 'next/server';
import { getResult } from '@/lib/kv-store';

export const runtime = 'nodejs';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;

  if (!sessionId) {
    return NextResponse.json({ error: '缺少 sessionId' }, { status: 400 });
  }

  try {
    const result = await getResult(sessionId);

    if (!result) {
      return NextResponse.json(
        { error: '结果不存在或已过期' },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('读取结果失败:', error);
    return NextResponse.json(
      { error: '读取结果失败，请稍后重试' },
      { status: 500 }
    );
  }
}
