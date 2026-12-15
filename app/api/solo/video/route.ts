/**
 * 提交 Seedance 图生视频任务
 *
 * 首帧 = portrait.url（新管线为本站 /api/solo/portrait/[id]/image，
 * 需转成绝对地址供上游拉取）。SOLO_VIDEO_ENABLED='false' 可整体关闭。
 */

import { NextResponse } from 'next/server';
import { getSoloResult, updateSoloResult } from '@/lib/kv-store';
import { submitVideoTask, isGenerationConfigured } from '@/lib/wanjie-gen';

export const runtime = 'nodejs';
export const maxDuration = 30;

const MOTION_PROMPT =
  'A gentle cinematic portrait motion: the person slowly turns toward the camera with a soft, natural smile, hair and light shifting subtly, shallow depth of field, warm natural window light, quiet emotional atmosphere, no text, no watermark.';

function videoEnabled(): boolean {
  return (process.env.SOLO_VIDEO_ENABLED ?? 'true').toLowerCase() !== 'false';
}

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

  const result = await getSoloResult(sessionId);
  if (!result) {
    return NextResponse.json({ error: '结果不存在或已过期' }, { status: 404 });
  }

  if (!videoEnabled() || !isGenerationConfigured()) {
    return NextResponse.json({ status: 'failed', error: '视频功能未开启' }, { status: 200 });
  }
  if (result.portrait.status !== 'ready' || !result.portrait.url) {
    return NextResponse.json({ error: '画像尚未就绪' }, { status: 409 });
  }
  if (result.video.status === 'succeeded' || result.video.status === 'submitting' ||
      result.video.status === 'queued' || result.video.status === 'running') {
    return NextResponse.json({ video: result.video }, { status: 202 });
  }

  try {
    // 上游要求可公开拉取的绝对 URL
    const frameUrl = result.portrait.url.startsWith('http')
      ? result.portrait.url
      : `${new URL(request.url).origin}${result.portrait.url}`;
    const taskId = await submitVideoTask(frameUrl, MOTION_PROMPT);
    const updated = await updateSoloResult(sessionId, (current) => ({
      ...current,
      video: { status: 'submitting', taskId, updatedAt: new Date().toISOString() },
    }));
    return NextResponse.json({ video: updated?.video }, { status: 202 });
  } catch (error) {
    console.error('提交 Seedance 任务失败:', error);
    await updateSoloResult(sessionId, (current) => ({
      ...current,
      video: { ...current.video, status: 'failed', updatedAt: new Date().toISOString() },
    }));
    return NextResponse.json({ status: 'failed', error: '视频生成失败' }, { status: 202 });
  }
}
