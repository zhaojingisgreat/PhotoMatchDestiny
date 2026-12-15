/**
 * 单人「正缘画像」分析入口
 *
 * POST multipart：photo、birthDate、birthTime?、gender(male|female)、
 * ageMin/ageMax?（伴侣年龄区间）、culturalStyle?、stylePreference?、
 * （兼容旧表单的 vibe?）、locale
 * 返回 { sessionId }，前端跳转 /solo/result/[sessionId]。
 * 本次只做文字分析（含照片风格），人物画像与生图由结果页异步触发。
 */

import { NextRequest, NextResponse } from 'next/server';
import { analyzeSolo, normalizeAgeRange, userAgeFromBirth } from '@/lib/solo-analysis';
import { checkRateLimit, getClientIP, createRateLimitResponse } from '@/lib/rate-limit';
import { saveSoloResult, incrementAnalysisCount } from '@/lib/kv-store';
import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/config';
import type { CulturalStyle, PartnerGender, StylePreference } from '@/types/solo';

export const runtime = 'nodejs';
// 万界网关在中国大陆，Vercel 跨境调用偶发超过 60s；Fluid Compute 下上限 300s。
export const maxDuration = 300;

const STYLE_PREFERENCES: StylePreference[] = [
  'warm_gentle',
  'mature_elegant',
  'sunny_energetic',
  'intellectual',
  'surprise',
];
const CULTURAL_STYLES: CulturalStyle[] = ['east_asian', 'european', 'no_preference'];

/** 旧四风格（已废弃）→ 新五档偏好，兼容部署间隙仍发 vibe 的旧前端 */
const LEGACY_VIBE_MAP: Record<string, StylePreference> = {
  artistic: 'warm_gentle',
  sporty: 'sunny_energetic',
  mature: 'mature_elegant',
  polished: 'intellectual',
};

export async function POST(request: NextRequest) {
  try {
    const clientIP = getClientIP(request);
    const rateLimitResult = checkRateLimit(clientIP, {
      maxRequests: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (rateLimitResult.limited) {
      return createRateLimitResponse(rateLimitResult);
    }

    const formData = await request.formData();
    const photo = formData.get('photo');
    const birthDateRaw = formData.get('birthDate');
    const birthTimeRaw = formData.get('birthTime');
    const genderRaw = formData.get('gender');
    const ageMinRaw = formData.get('ageMin');
    const ageMaxRaw = formData.get('ageMax');
    const culturalRaw = formData.get('culturalStyle');
    const styleRaw = formData.get('stylePreference');
    const vibeRaw = formData.get('vibe');
    const localeRaw = formData.get('locale');

    if (!(photo instanceof File) || !birthDateRaw || typeof birthDateRaw !== 'string') {
      return NextResponse.json({ error: '请提供照片和生日信息' }, { status: 400 });
    }
    if (!photo.type.startsWith('image/')) {
      return NextResponse.json({ error: '请上传有效的图片文件' }, { status: 400 });
    }

    const gender: PartnerGender = genderRaw === 'female' ? 'female' : 'male';

    // 伴侣年龄区间（可选；缺省由 analyzeSolo 按用户年龄 ±5 推导并夹到 21+）
    const ageMin = Number(ageMinRaw);
    const ageMax = Number(ageMaxRaw);
    const ageRange: [number, number] | undefined =
      Number.isFinite(ageMin) && Number.isFinite(ageMax) && ageMin <= ageMax && ageMin > 0
        ? [Math.round(ageMin), Math.round(ageMax)]
        : undefined;

    const culturalStyle: CulturalStyle = (CULTURAL_STYLES as string[]).includes(String(culturalRaw))
      ? (culturalRaw as CulturalStyle)
      : 'no_preference';
    const stylePreference: StylePreference = (STYLE_PREFERENCES as string[]).includes(String(styleRaw))
      ? (styleRaw as StylePreference)
      : (typeof vibeRaw === 'string' && LEGACY_VIBE_MAP[vibeRaw]) || 'surprise';

    const locale = isLocale(localeRaw) ? localeRaw : DEFAULT_LOCALE;

    const birthTime = typeof birthTimeRaw === 'string' && /^\d{2}:\d{2}$/.test(birthTimeRaw)
      ? birthTimeRaw
      : '12:00';
    const birth = new Date(`${birthDateRaw}T${birthTime}:00`);
    if (Number.isNaN(birth.getTime())) {
      return NextResponse.json({ error: '生日格式无效' }, { status: 400 });
    }

    const imageBuffer = Buffer.from(await photo.arrayBuffer());

    // 服务端统一夹取年龄区间：缺省按用户年龄 ±5，下限 21
    const chosenAgeRange = normalizeAgeRange(ageRange, userAgeFromBirth(birth));

    const analysis = await analyzeSolo({
      imageBuffer,
      mimeType: photo.type || 'image/jpeg',
      birth,
      gender,
      ageRange: chosenAgeRange,
      culturalStyle,
      stylePreference,
      locale,
    });

    const sessionId = Date.now().toString(36) + Math.random().toString(36).substring(2);
    const now = new Date().toISOString();

    try {
      await saveSoloResult({
        sessionId,
        createdAt: now,
        locale,
        input: {
          birthDate: birthDateRaw,
          birthTime: birthTimeRaw && typeof birthTimeRaw === 'string' ? birthTimeRaw : undefined,
          gender,
          ageRange: chosenAgeRange,
          culturalStyle,
          stylePreference,
        },
        analysis,
        portrait: { status: 'pending', attempts: 0, updatedAt: now },
        video: { status: 'none', updatedAt: now },
        unlock: { shared: false },
      });
    } catch (saveError) {
      console.error('保存单人结果失败:', saveError);
      return NextResponse.json({ error: '保存失败，请稍后重试' }, { status: 500 });
    }

    try {
      await incrementAnalysisCount();
    } catch (countError) {
      console.error('分析计数失败:', countError);
    }

    return NextResponse.json({ sessionId });
  } catch (error) {
    console.error('单人分析出错:', error);
    const message = error instanceof Error ? error.message : '分析失败，请稍后重试';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
