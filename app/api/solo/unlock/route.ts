/**
 * 分享解锁（信任制）：把 unlock.shared 置为 true，返回完整结果。
 * 本版不做支付；后续支付接口直接写 unlock.shared 即可复用此视图。
 */

import { NextResponse } from 'next/server';
import { getSoloResult, updateSoloResult } from '@/lib/kv-store';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  let sessionId: string | undefined;
  try {
    const body = await request.json();
    sessionId = typeof body?.sessionId === 'string' ? body.sessionId : undefined;
  } catch {
    // ignore
  }
  if (!sessionId) {
    return NextResponse.json({ error: '缺少 sessionId' }, { status: 400 });
  }

  const existing = await getSoloResult(sessionId);
  if (!existing) {
    return NextResponse.json({ error: '结果不存在或已过期' }, { status: 404 });
  }

  try {
    const updated = existing.unlock.shared
      ? existing
      : await updateSoloResult(sessionId, (current) => ({
          ...current,
          unlock: { ...current.unlock, shared: true },
        }));

    return NextResponse.json(updated ?? existing);
  } catch (error) {
    console.error('解锁失败:', error);
    return NextResponse.json({ error: '解锁失败，请稍后重试' }, { status: 500 });
  }
}
