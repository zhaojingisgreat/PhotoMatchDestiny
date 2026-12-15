/**
 * 查询画像状态
 *
 * 生图已改为 POST 内同步执行：这里只读 KV 状态。
 * submitting 超过 170s 仍未落定 → 视为函数中途被杀，标记 failed 让前端重试。
 */

import { NextResponse } from 'next/server';
import { getSoloResult, updateSoloResult } from '@/lib/kv-store';
import type { PortraitState } from '@/types/solo';

export const runtime = 'nodejs';
export const maxDuration = 30;

const STALE_MS = 170_000;

function publicPortrait(portrait: PortraitState): PortraitState {
  return { ...portrait, dataUri: undefined };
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

    const portrait = result.portrait;
    if (portrait.status === 'submitting') {
      const updatedAtMs = Date.parse(portrait.updatedAt);
      if (!Number.isFinite(updatedAtMs) || Date.now() - updatedAtMs > STALE_MS) {
        const updated = await updateSoloResult(sessionId, (current) => ({
          ...current,
          portrait: {
            ...current.portrait,
            status: 'failed',
            updatedAt: new Date().toISOString(),
          },
        }));
        return NextResponse.json({
          portrait: publicPortrait(updated?.portrait ?? portrait),
        });
      }
    }

    return NextResponse.json({ portrait: publicPortrait(portrait) });
  } catch (error) {
    console.error('查询画像失败:', error);
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}
