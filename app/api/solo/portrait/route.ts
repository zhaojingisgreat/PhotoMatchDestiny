/**
 * 生成 AI Soulmate 画像（Stage 2 人物画像 + Stage 3 生图，同步执行，幂等）
 *
 * 只把文字画像传给生图模型，绝不上传用户照片。
 * 成功后 portrait.status='ready'，图片以 JPEG data URI 存 KV，
 * 前端经 /api/solo/portrait/[sessionId]/image 展示。
 * 重新生成：body 传 { regenerate: true }，换随机种子出一张不同的脸。
 */

import { NextResponse } from 'next/server';
import { getSoloResult, updateSoloResult } from '@/lib/kv-store';
import { generatePortraitImage, isGenerationConfigured } from '@/lib/wanjie-gen';
import { designSoulmate } from '@/lib/portrait-designer';
import { buildFinalImagePrompt } from '@/lib/solo-prompts';
import { FALLBACK_PHOTO_STYLE, normalizeAgeRange, userAgeFromBirth } from '@/lib/solo-analysis';
import { calculateZodiac } from '@/lib/zodiac-calculation';
import type { PortraitState } from '@/types/solo';

export const runtime = 'nodejs';
// Stage 2（≤ 2×60s）+ Stage 3（≤ 180s）：Fluid Compute 上限 300s
export const maxDuration = 300;

/** 超过该时长仍为 submitting，视为上次执行已中断（函数被杀），允许重新提交 */
const STALE_MS = 170_000;
/** 结果页自动触发重试上限；用户主动「重新生成」不受此限 */
const AUTO_ATTEMPT_LIMIT = 2;
/** 总次数封顶（成本控制） */
const MAX_ATTEMPTS = 6;

/** 客户端响应剔除 dataUri（数百 KB），图片走独立 GET 路由 */
function publicPortrait(portrait: PortraitState): PortraitState {
  return { ...portrait, dataUri: undefined };
}

export async function POST(request: Request) {
  let sessionId: string | undefined;
  let regenerate = false;
  try {
    const body = await request.json();
    sessionId = typeof body?.sessionId === 'string' ? body.sessionId : undefined;
    regenerate = body?.regenerate === true;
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

  const portrait = result.portrait;
  const updatedAtMs = Date.parse(portrait.updatedAt);
  const staleSubmitting =
    portrait.status === 'submitting' && Date.now() - updatedAtMs > STALE_MS;

  // 幂等：已就绪 / 正在生成（未超时）不重复提交
  if (!regenerate) {
    if (portrait.status === 'ready' || (portrait.status === 'submitting' && !staleSubmitting)) {
      return NextResponse.json(
        { status: portrait.status, portrait: publicPortrait(portrait) },
        { status: 202 }
      );
    }
    if (portrait.status === 'failed' && portrait.attempts >= AUTO_ATTEMPT_LIMIT) {
      return NextResponse.json(
        { status: 'failed', portrait: publicPortrait(portrait) },
        { status: 202 }
      );
    }
  }
  if (portrait.attempts >= MAX_ATTEMPTS) {
    return NextResponse.json(
      { status: 'failed', error: '已达生成次数上限', portrait: publicPortrait(portrait) },
      { status: 202 }
    );
  }

  if (!isGenerationConfigured()) {
    const updated = await updateSoloResult(sessionId, (current) => ({
      ...current,
      portrait: {
        ...current.portrait,
        status: 'failed',
        attempts: current.portrait.attempts + 1,
        updatedAt: new Date().toISOString(),
      },
    }));
    return NextResponse.json(
      { status: 'failed', error: '生图服务未配置', portrait: updated?.portrait },
      { status: 202 }
    );
  }

  // 先置 submitting 占位，防止连续点击叠加任务（附 updatedAt 供超时检测）
  await updateSoloResult(sessionId, (current) => ({
    ...current,
    portrait: { ...current.portrait, status: 'submitting', updatedAt: new Date().toISOString() },
  }));

  const deadline = Date.now() + 280_000;

  try {
    const birth = new Date(`${result.input.birthDate}T12:00:00`);
    const ageRange =
      result.input.ageRange ?? normalizeAgeRange(undefined, userAgeFromBirth(birth));

    // Stage 2：文本画像（照片风格只以语义词传入，不传原图）
    const profile = await designSoulmate({
      gender: result.input.gender,
      ageRange,
      stylePreference: result.input.stylePreference ?? 'surprise',
      culturalStyle: result.input.culturalStyle ?? 'no_preference',
      birthday: result.input.birthDate,
      zodiac: calculateZodiac(birth).sign,
      photoStyle: result.analysis.photoStyle ?? FALLBACK_PHOTO_STYLE,
      locale: result.locale,
    });

    // Stage 3：character 字段填入固定英文模板 → gpt-image
    const remaining = deadline - Date.now();
    if (remaining < 45_000) throw new Error('生成预算不足');

    const prompt = buildFinalImagePrompt(
      profile.character,
      profile.negativeConstraints,
      result.input.culturalStyle ?? 'no_preference'
    );
    const image = await generatePortraitImage(prompt, {
      timeoutMs: Math.min(240_000, remaining),
    });

    const updated = await updateSoloResult(sessionId, (current) => ({
      ...current,
      soulmate: profile,
      portrait: {
        status: 'ready',
        url: `/api/solo/portrait/${sessionId}/image`,
        dataUri: image.dataUri,
        attempts: current.portrait.attempts + 1,
        updatedAt: new Date().toISOString(),
      },
    }));
    return NextResponse.json(
      {
        status: 'ready',
        portrait: publicPortrait(updated?.portrait ?? portrait),
        // 重新生成时人物名/年龄会变，带回新画像供前端立即更新
        soulmate: updated?.soulmate,
      },
      { status: 202 }
    );
  } catch (error) {
    console.error('画像生成失败:', error);
    const updated = await updateSoloResult(sessionId, (current) => ({
      ...current,
      portrait: {
        ...current.portrait,
        status: 'failed',
        attempts: current.portrait.attempts + 1,
        updatedAt: new Date().toISOString(),
      },
    }));
    return NextResponse.json(
      { status: 'failed', error: '画像生成失败', portrait: updated?.portrait },
      { status: 202 }
    );
  }
}
