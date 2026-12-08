/**
 * 分析 API 路由
 * 接收照片和生日信息，返回完整的匹配度分析结果
 */

import { NextRequest, NextResponse } from 'next/server';
import { analyzePhoto } from '@/lib/ai-analysis';
import { analyzeBazi } from '@/lib/bazi-calculation';
import { analyzeZodiac } from '@/lib/zodiac-calculation';
import { calculateOverallCompatibility } from '@/lib/compatibility';
import { checkRateLimit, getClientIP, createRateLimitResponse } from '@/lib/rate-limit';
import { saveResult, incrementAnalysisCount } from '@/lib/kv-store';
import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n/config';

// 配置 API 路由
export const runtime = 'nodejs';
export const maxDuration = 60; // 最长 60 秒

export async function POST(request: NextRequest) {
  try {
    // 检查限流
    const clientIP = getClientIP(request);
    const rateLimitResult = checkRateLimit(clientIP, {
      maxRequests: 10, // 每个时间窗口最多 10 次请求
      windowMs: 15 * 60 * 1000, // 15 分钟
    });

    if (rateLimitResult.limited) {
      return createRateLimitResponse(rateLimitResult);
    }
    // 解析表单数据
    const formData = await request.formData();

    const photo = formData.get('photo') as File;
    const person1Name = formData.get('person1Name') as string | null;
    const person1BirthDate = formData.get('person1BirthDate') as string;
    const person1BirthTime = formData.get('person1BirthTime') as string | null;
    const person2Name = formData.get('person2Name') as string | null;
    const person2BirthDate = formData.get('person2BirthDate') as string;
    const person2BirthTime = formData.get('person2BirthTime') as string | null;

    // 生成时选定的语言：AI 正文按此语言生成并冻结
    const localeRaw = formData.get('locale');
    const locale = isLocale(localeRaw) ? localeRaw : DEFAULT_LOCALE;

    // 验证必填字段
    if (!photo || !person1BirthDate || !person2BirthDate) {
      return NextResponse.json(
        { error: '请提供照片和双方生日信息' },
        { status: 400 }
      );
    }

    // 合成出生时间：有时辰用时辰，否则默认正午（避免午夜被错算成子时）
    const buildBirthDateTime = (dateStr: string, timeStr: string | null): Date => {
      const time = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : '12:00';
      return new Date(`${dateStr}T${time}:00`);
    };
    const person1Birth = buildBirthDateTime(person1BirthDate, person1BirthTime);
    const person2Birth = buildBirthDateTime(person2BirthDate, person2BirthTime);

    // 验证图片类型
    if (!photo.type.startsWith('image/')) {
      return NextResponse.json(
        { error: '请上传有效的图片文件' },
        { status: 400 }
      );
    }

    // 读取图片数据（图片已在浏览器端压缩：合照 ≤3.5MB，单人照每张 ≤1.9MB，均 ≤2560px）
    const photoBuffer = Buffer.from(await photo.arrayBuffer());
    const photoMimeType = photo.type || 'image/jpeg';

    // 第二张照片（单人照模式，可选）：存在时 AI 按「两张独立人像」模式分析
    const photo2Entry = formData.get('photo2');
    const photo2 = photo2Entry instanceof File && photo2Entry.size > 0 ? photo2Entry : null;
    if (photo2 && !photo2.type.startsWith('image/')) {
      return NextResponse.json(
        { error: '请上传有效的图片文件' },
        { status: 400 }
      );
    }
    const photo2Buffer = photo2 ? Buffer.from(await photo2.arrayBuffer()) : null;

    // 生成 sessionId
    const sessionId = Date.now().toString(36) + Math.random().toString(36).substring(2);

    // 并行执行 AI 分析和八字计算
    const [aiAnalysis, baziAnalysis] = await Promise.all([
      // AI 照片分析
      analyzePhoto(
        photoBuffer,
        photoMimeType,
        locale,
        photo2Buffer ? { buffer: photo2Buffer, mimeType: photo2!.type || 'image/jpeg' } : undefined
      ),

      // 八字计算
      analyzeBazi(
        person1Birth,
        person2Birth,
        person1Name || undefined,
        person2Name || undefined
      ),
    ]);

    // 星座分析（基于出生日期）
    const zodiacAnalysis = analyzeZodiac(
      person1Birth,
      person2Birth,
      person1Name || undefined,
      person2Name || undefined
    );

    // 计算综合匹配度
    const result = calculateOverallCompatibility(
      aiAnalysis,
      baziAnalysis,
      zodiacAnalysis,
      sessionId,
      undefined, // 不把照片数据存入结果，避免 KV 体积过大
      locale
    );

    // 保存结果到 KV，供分享链接按 sessionId 读取
    try {
      await saveResult(result);
    } catch (saveError) {
      // 保存失败不阻断主流程，用户仍可查看当前结果，仅分享链接可能失效
      console.error('保存结果到 KV 失败:', saveError);
    }

    // 社会证明计数 +1（内部已捕获异常，失败仅记日志，不阻断分析）
    try {
      await incrementAnalysisCount();
    } catch (countError) {
      console.error('分析计数失败:', countError);
    }

    // 返回完整分析结果
    return NextResponse.json(result);

  } catch (error) {
    console.error('分析过程出错:', error);

    // 返回友好的错误信息
    const errorMessage = error instanceof Error ? error.message : '分析失败，请稍后重试';

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
