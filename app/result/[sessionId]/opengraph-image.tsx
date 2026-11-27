/**
 * 动态 OG 预览图
 *
 * X.com / Twitter 分享时显示的卡片图。
 * 按 sessionId 从 KV 读取分数，实时渲染。
 */

import { ImageResponse } from 'next/og';
import { getResult } from '@/lib/kv-store';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Couple Compatibility Score — PhotoMatchDestiny';

export default async function Image({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  // 从 KV 读取结果；若不存在则渲染通用卡片
  const result = await getResult(sessionId).catch(() => null);

  const score = result?.overallScore ?? null;
  const rating = result?.rating ?? null;

  // 配色：分数高低决定强调色
  const accent =
    score === null
      ? '#ec4899'
      : score >= 90
      ? '#f43f5e'
      : score >= 80
      ? '#ec4899'
      : score >= 70
      ? '#a855f7'
      : '#6366f1';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #fff1f5 0%, #fdf2f8 50%, #fef9ec 100%)',
          fontFamily: 'sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background decorative circles */}
        <div
          style={{
            position: 'absolute',
            top: -120,
            left: -120,
            width: 400,
            height: 400,
            borderRadius: '50%',
            background: `${accent}18`,
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -80,
            right: -80,
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: `${accent}12`,
            display: 'flex',
          }}
        />

        {/* Site name */}
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 60,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: accent,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
            </svg>
          </div>
          <span style={{ fontSize: 28, fontWeight: 700, color: '#1e293b' }}>
            PhotoMatch<span style={{ color: accent }}>Destiny</span>
          </span>
        </div>

        {/* Main content */}
        {score !== null ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 24,
            }}
          >
            {/* Score circle */}
            <div
              style={{
                width: 220,
                height: 220,
                borderRadius: '50%',
                border: `12px solid ${accent}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#ffffff',
                boxShadow: `0 0 60px ${accent}30`,
              }}
            >
              <span
                style={{
                  fontSize: 80,
                  fontWeight: 800,
                  color: '#0f172a',
                  lineHeight: 1,
                }}
              >
                {score}
              </span>
              <span
                style={{
                  fontSize: 18,
                  color: '#94a3b8',
                  fontWeight: 500,
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                }}
              >
                / 100
              </span>
            </div>

            {/* Rating badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: `${accent}18`,
                borderRadius: 999,
                padding: '12px 32px',
              }}
            >
              <span style={{ fontSize: 32, fontWeight: 700, color: accent }}>
                {rating}
              </span>
            </div>

            {/* Sub-label */}
            <div
              style={{
                fontSize: 22,
                color: '#475569',
                fontWeight: 400,
                textAlign: 'center',
              }}
            >
              AI · BaZi · Astrology — three systems, one verdict
            </div>
          </div>
        ) : (
          /* Generic fallback card when session not found */
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div
              style={{
                fontSize: 64,
                fontWeight: 800,
                color: '#0f172a',
                textAlign: 'center',
                lineHeight: 1.1,
              }}
            >
              Are you two{' '}
              <span style={{ color: accent }}>meant to be?</span>
            </div>
            <div style={{ fontSize: 28, color: '#64748b', textAlign: 'center' }}>
              Upload a photo. Get your compatibility score.
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div
          style={{
            position: 'absolute',
            bottom: 44,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            style={{
              background: accent,
              color: 'white',
              borderRadius: 999,
              padding: '10px 28px',
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            Find your score → photomatchdestiny.com
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
