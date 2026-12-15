/**
 * 画像图片输出（公开 GET）
 *
 * 新管线的图以 JPEG data URI 存在 KV 中，这里解码为图片字节返回；
 * 该地址同时作为 Seedance 视频首帧的「公开可拉取 URL」。
 * 存量旧记录（portrait.url 为上游 https 地址）直接 302 过去。
 */

import { NextResponse } from 'next/server';
import { getSoloResult } from '@/lib/kv-store';

export const runtime = 'nodejs';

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
    const portrait = result?.portrait;
    if (!portrait) {
      return NextResponse.json({ error: '结果不存在或已过期' }, { status: 404 });
    }

    const match = portrait.dataUri?.match(/^data:(image\/[\w.+-]+);base64,(.+)$/);
    if (match) {
      const bytes = new Uint8Array(Buffer.from(match[2], 'base64'));
      return new Response(bytes, {
        headers: {
          'Content-Type': match[1],
          'Cache-Control': 'public, max-age=86400, immutable',
        },
      });
    }

    // 存量记录：旧即梦管线的 https 图片地址
    if (portrait.url?.startsWith('http')) {
      return NextResponse.redirect(portrait.url);
    }

    return NextResponse.json({ error: '图片不存在' }, { status: 404 });
  } catch (error) {
    console.error('读取画像图片失败:', error);
    return NextResponse.json({ error: '读取失败' }, { status: 500 });
  }
}
