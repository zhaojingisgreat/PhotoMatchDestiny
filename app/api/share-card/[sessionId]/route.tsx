/**
 * 可分享图片卡片（1080×1080 方形 PNG）
 *
 * 用户在结果页一键下载后可直接发到 X.com / 小红书 / Instagram。
 * 按 sessionId 从 KV 读取，服务端用 next/og 渲染，避免客户端 oklch 颜色兼容问题。
 */

import { ImageResponse } from 'next/og';
import { getResult } from '@/lib/kv-store';
import { calculateAIOverallScore } from '@/lib/ai-analysis';

export const runtime = 'nodejs';

const SIZE = 1080;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  const result = await getResult(sessionId).catch(() => null);

  if (!result) {
    return new Response('Result not found', { status: 404 });
  }

  const score = result.overallScore;
  const rating = result.rating;
  const aiScore = calculateAIOverallScore(result.aiAnalysis);
  const baziScore = result.baziAnalysis.compatibility.score;
  const zodiacScore = result.zodiacAnalysis.compatibility.score;

  const accent =
    score >= 90 ? '#f43f5e'
    : score >= 80 ? '#ec4899'
    : score >= 70 ? '#a855f7'
    : score >= 60 ? '#6366f1'
    : '#64748b';

  const dimensions = [
    { label: 'AI Photo', value: aiScore },
    { label: 'BaZi 八字', value: baziScore },
    { label: 'Astrology 星盘', value: zodiacScore },
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          background: 'linear-gradient(160deg, #fff1f5 0%, #fdf2f8 55%, #fef9ec 100%)',
          fontFamily: 'sans-serif',
          position: 'relative',
          overflow: 'hidden',
          padding: '72px 64px',
        }}
      >
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -160, right: -160, width: 480, height: 480, borderRadius: '50%', background: `${accent}14`, display: 'flex' }} />
        <div style={{ position: 'absolute', bottom: -120, left: -120, width: 360, height: 360, borderRadius: '50%', background: `${accent}10`, display: 'flex' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 56 }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="white">
              <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
            </svg>
          </div>
          <span style={{ fontSize: 40, fontWeight: 700, color: '#1e293b' }}>
            PhotoMatch<span style={{ color: accent }}>Destiny</span>
          </span>
        </div>

        {/* Score ring */}
        <div
          style={{
            width: 340,
            height: 340,
            borderRadius: '50%',
            border: `18px solid ${accent}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#ffffff',
            boxShadow: `0 0 80px ${accent}30`,
            marginBottom: 36,
          }}
        >
          <span style={{ fontSize: 140, fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>{score}</span>
          <span style={{ fontSize: 26, color: '#94a3b8', fontWeight: 500, letterSpacing: 3, textTransform: 'uppercase' }}>/ 100</span>
        </div>

        {/* Rating badge */}
        <div style={{ display: 'flex', background: `${accent}18`, borderRadius: 999, padding: '16px 48px', marginBottom: 56 }}>
          <span style={{ fontSize: 48, fontWeight: 700, color: accent }}>{rating}</span>
        </div>

        {/* Three dimensions */}
        <div style={{ display: 'flex', gap: 28, marginBottom: 'auto' }}>
          {dimensions.map((d) => (
            <div
              key={d.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                background: '#ffffff',
                borderRadius: 28,
                padding: '28px 40px',
                boxShadow: '0 8px 30px rgba(15,23,42,0.06)',
                minWidth: 220,
              }}
            >
              <span style={{ fontSize: 60, fontWeight: 800, color: accent, lineHeight: 1 }}>{d.value}</span>
              <span style={{ fontSize: 26, color: '#64748b', fontWeight: 500, marginTop: 10 }}>{d.label}</span>
            </div>
          ))}
        </div>

        {/* Footer CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 48 }}>
          <span style={{ fontSize: 30, color: '#475569', fontWeight: 500 }}>
            What&apos;s your score? → photomatchdestiny.com
          </span>
        </div>
      </div>
    ),
    { width: SIZE, height: SIZE }
  );
}
