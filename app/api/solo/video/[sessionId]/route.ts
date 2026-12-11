/**
 * 查询 Seedance 视频任务
 *
 * 成功后记录 url + urlExpiresAt（24h）；URL 超过 ~23h 时重新查询刷新。
 */

import { NextResponse } from 'next/server';
import { getSoloResult, updateSoloResult } from '@/lib/kv-store';
import { pollVideoTask } from '@/lib/wanjie-gen';
import type { SoloVideoStatus } from '@/types/solo';

export const runtime = 'nodejs';
export const maxDuration = 30;

const REFRESH_AFTER_MS = 23 * 60 * 60 * 1000;

function needsPoll(status: SoloVideoStatus): boolean {
  return status === 'submitting' || status === 'queued' || status === 'running';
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

    const video = result.video;
    if (!video.taskId) {
      return NextResponse.json({ video });
    }

    const expired = video.urlExpiresAt ? Date.now() > new Date(video.urlExpiresAt).getTime() - REFRESH_AFTER_MS : false;
    if (!needsPoll(video.status) && !(video.status === 'succeeded' && expired)) {
      return NextResponse.json({ video });
    }

    const poll = await pollVideoTask(video.taskId);

    if (poll.status === 'succeeded') {
      const now = new Date();
      const updated = await updateSoloResult(sessionId, (current) => ({
        ...current,
        video: {
          status: 'succeeded',
          taskId: current.video.taskId,
          url: poll.videoUrl,
          urlExpiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: now.toISOString(),
        },
      }));
      return NextResponse.json({ video: updated?.video ?? video });
    }

    if (poll.status === 'failed' || poll.status === 'expired') {
      const status: SoloVideoStatus = poll.status === 'expired' ? 'expired' : 'failed';
      const updated = await updateSoloResult(sessionId, (current) => ({
        ...current,
        video: { ...current.video, status, updatedAt: new Date().toISOString() },
      }));
      return NextResponse.json({ video: updated?.video ?? video });
    }

    // queued / running：同步上游状态，便于前端展示更细的进度
    const status: SoloVideoStatus = poll.status;
    if (status !== video.status) {
      const updated = await updateSoloResult(sessionId, (current) => ({
        ...current,
        video: { ...current.video, status, updatedAt: new Date().toISOString() },
      }));
      return NextResponse.json({ video: updated?.video ?? video });
    }
    return NextResponse.json({ video });
  } catch (error) {
    console.error('查询视频失败:', error);
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}
