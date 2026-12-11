/**
 * 提交即梦文生图任务（幂等）
 *
 * 只把 AppearanceSpec 拼成文字 prompt，绝不上传用户照片。
 * 提交成功后 portrait.status = 'submitting' + taskId，前端轮询 GET 查询。
 */

import { NextResponse } from 'next/server';
import { getSoloResult, updateSoloResult } from '@/lib/kv-store';
import { submitImageTask, isGenerationConfigured } from '@/lib/wanjie-gen';
import { buildImagePrompt } from '@/lib/solo-prompts';

export const runtime = 'nodejs';
export const maxDuration = 30;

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

  // 幂等：已就绪或正在生成时不重复提交
  if (result.portrait.status === 'ready' || result.portrait.status === 'submitting') {
    return NextResponse.json({ status: result.portrait.status }, { status: 202 });
  }

  if (!isGenerationConfigured()) {
    await updateSoloResult(sessionId, (current) => ({
      ...current,
      portrait: { ...current.portrait, status: 'failed', attempts: current.portrait.attempts + 1, updatedAt: new Date().toISOString() },
    }));
    return NextResponse.json({ status: 'failed', error: '生图服务未配置' }, { status: 202 });
  }

  try {
    const prompt = buildImagePrompt(result.analysis.appearanceSpec);
    const taskId = await submitImageTask(prompt);
    const updated = await updateSoloResult(sessionId, (current) => ({
      ...current,
      portrait: {
        status: 'submitting',
        taskId,
        attempts: current.portrait.attempts + 1,
        updatedAt: new Date().toISOString(),
      },
    }));
    return NextResponse.json({ status: 'submitting', portrait: updated?.portrait }, { status: 202 });
  } catch (error) {
    console.error('提交即梦任务失败:', error);
    await updateSoloResult(sessionId, (current) => ({
      ...current,
      portrait: {
        ...current.portrait,
        status: 'failed',
        attempts: current.portrait.attempts + 1,
        updatedAt: new Date().toISOString(),
      },
    }));
    return NextResponse.json({ status: 'failed', error: '画像生成失败' }, { status: 202 });
  }
}
