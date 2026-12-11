/**
 * 查询即梦画像任务
 *
 * submitting 时向上游查一次：done → ready + url；failed → failed。
 */

import { NextResponse } from 'next/server';
import { getSoloResult, updateSoloResult } from '@/lib/kv-store';
import { pollImageTask } from '@/lib/wanjie-gen';

export const runtime = 'nodejs';
export const maxDuration = 30;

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

    if (result.portrait.status !== 'submitting' || !result.portrait.taskId) {
      return NextResponse.json({ portrait: result.portrait });
    }

    const poll = await pollImageTask(result.portrait.taskId);
    if (poll.status === 'done') {
      const updated = await updateSoloResult(sessionId, (current) => ({
        ...current,
        portrait: {
          ...current.portrait,
          status: 'ready',
          url: poll.url,
          updatedAt: new Date().toISOString(),
        },
      }));
      return NextResponse.json({ portrait: updated?.portrait ?? result.portrait });
    }

    if (poll.status === 'failed') {
      console.error('即梦任务失败:', poll.error);
      const updated = await updateSoloResult(sessionId, (current) => ({
        ...current,
        portrait: { ...current.portrait, status: 'failed', updatedAt: new Date().toISOString() },
      }));
      return NextResponse.json({ portrait: updated?.portrait ?? result.portrait });
    }

    return NextResponse.json({ portrait: result.portrait });
  } catch (error) {
    console.error('查询画像失败:', error);
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}
