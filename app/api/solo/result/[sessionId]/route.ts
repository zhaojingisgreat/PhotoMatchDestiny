/**
 * 单人结果读取（脱敏视图）
 *
 * 未分享解锁时，③–⑨ 只回 teaser（body/quote 清空），避免免费窥全。
 */

import { NextResponse } from 'next/server';
import { getSoloResult } from '@/lib/kv-store';
import type { SoloResult } from '@/types/solo';

export const runtime = 'nodejs';

function sanitize(result: SoloResult): SoloResult {
  if (result.unlock.shared) return result;
  return {
    ...result,
    analysis: {
      ...result.analysis,
      cells: result.analysis.cells.map((cell) =>
        cell.free ? cell : { ...cell, body: '', quote: '' }
      ),
    },
  };
}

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
    return NextResponse.json(sanitize(result));
  } catch (error) {
    console.error('读取单人结果失败:', error);
    return NextResponse.json({ error: '读取结果失败，请稍后重试' }, { status: 500 });
  }
}
