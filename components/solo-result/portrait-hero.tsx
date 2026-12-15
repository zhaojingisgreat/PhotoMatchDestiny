'use client';

/**
 * 拱形画像 hero + Seedance 视频。
 *
 * - 进页若 portrait 为 pending，自动 POST（gpt-image 同步生成）并轮询；
 *   失败可重试；就绪后可「换一张面孔」重新生成（regenerate）。
 * - 画像就绪后点「让画像动起来」提交图生视频任务并轮询。
 * 轮询由前端驱动，带 cancelled guard，间隔约 4.5s、上限约 60 次。
 */

import { useCallback, useEffect, useRef } from 'react';
import { Loader2, Play, RefreshCw, Sparkles } from 'lucide-react';
import type {
  PortraitState,
  SoloAnalysisHero,
  SoloVideoState,
  SoulmateProfile,
} from '@/types/solo';
import { useI18n } from '@/lib/i18n/context';

interface Props {
  sessionId: string;
  portrait: PortraitState;
  video: SoloVideoState;
  hero: SoloAnalysisHero;
  soulmate?: SoulmateProfile;
  onPortraitChange: (portrait: PortraitState) => void;
  onVideoChange: (video: SoloVideoState) => void;
  onSoulmateChange: (soulmate: SoulmateProfile) => void;
}

const PORTRAIT_POLL_MS = 4500;
const VIDEO_POLL_MS = 5000;
const MAX_ATTEMPTS = 60;

export function PortraitHero({
  sessionId,
  portrait,
  video,
  hero,
  soulmate,
  onPortraitChange,
  onVideoChange,
  onSoulmateChange,
}: Props) {
  const { t } = useI18n();

  // 提交请求在途时跳过轮询结果，避免旧状态覆盖本次响应
  const submitInFlight = useRef(false);

  const submitPortrait = useCallback(
    async (regenerate = false) => {
      submitInFlight.current = true;
      try {
        const res = await fetch('/api/solo/portrait', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, regenerate }),
        });
        const data = await res.json().catch(() => null);
        if (data?.soulmate && typeof data.soulmate === 'object') {
          onSoulmateChange(data.soulmate as SoulmateProfile);
        }
        if (data?.portrait && typeof data.portrait === 'object') {
          onPortraitChange(data.portrait as PortraitState);
        } else if (typeof data?.status === 'string') {
          onPortraitChange({ ...portrait, status: data.status });
        }
      } catch {
        // 网络抖动：保持当前态，用户可再点重试
      } finally {
        submitInFlight.current = false;
      }
    },
    [sessionId, portrait, onPortraitChange, onSoulmateChange]
  );

  // pending → 自动提交
  useEffect(() => {
    if (portrait.status === 'pending') {
      void submitPortrait();
    }
    // submitPortrait 依赖 portrait，这里仅在 status 切换时触发
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portrait.status]);

  // submitting → 轮询
  useEffect(() => {
    if (portrait.status !== 'submitting') return;
    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = async () => {
      if (cancelled) return;
      attempts += 1;
      try {
        const res = await fetch(`/api/solo/portrait/${sessionId}`);
        if (!submitInFlight.current && res.ok) {
          const data = await res.json();
          const next = data?.portrait as PortraitState | undefined;
          if (next) {
            onPortraitChange(next);
            if (next.status === 'ready' || next.status === 'failed') return;
          }
        }
      } catch {
        // 忽略单次失败，继续轮询
      }
      if (!cancelled && attempts < MAX_ATTEMPTS) {
        timer = setTimeout(tick, PORTRAIT_POLL_MS);
      }
    };

    timer = setTimeout(tick, 2500);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [portrait.status, sessionId, onPortraitChange]);

  const handleRegenerate = useCallback(() => {
    // 立即转 submitting 展示进度；最终状态以 POST 响应为准
    onPortraitChange({ ...portrait, status: 'submitting', updatedAt: new Date().toISOString() });
    void submitPortrait(true);
  }, [portrait, onPortraitChange, submitPortrait]);

  const submitVideo = useCallback(async () => {
    try {
      const res = await fetch('/api/solo/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json().catch(() => null);
      if (data?.video && typeof data.video === 'object') {
        onVideoChange(data.video as SoloVideoState);
      } else if (typeof data?.status === 'string') {
        onVideoChange({ ...video, status: data.status });
      }
    } catch {
      // 保持当前态
    }
  }, [sessionId, video, onVideoChange]);

  // 视频进行中 → 轮询
  useEffect(() => {
    const status = video.status;
    if (status !== 'submitting' && status !== 'queued' && status !== 'running') return;
    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = async () => {
      if (cancelled) return;
      attempts += 1;
      try {
        const res = await fetch(`/api/solo/video/${sessionId}`);
        if (res.ok) {
          const data = await res.json();
          const next = data?.video as SoloVideoState | undefined;
          if (next) {
            onVideoChange(next);
            if (next.status === 'succeeded' || next.status === 'failed' || next.status === 'expired') {
              return;
            }
          }
        }
      } catch {
        // 继续
      }
      if (!cancelled && attempts < MAX_ATTEMPTS) {
        timer = setTimeout(tick, VIDEO_POLL_MS);
      }
    };

    timer = setTimeout(tick, 3000);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [video.status, sessionId, onVideoChange]);

  const isPortraitBusy = portrait.status === 'pending' || portrait.status === 'submitting';
  const isVideoBusy =
    video.status === 'submitting' || video.status === 'queued' || video.status === 'running';

  return (
    <div className="flex flex-col items-center">
      {/* 拱形画像框 */}
      <div className="relative w-full max-w-[360px]">
        <div className="pointer-events-none absolute -inset-3 rounded-t-full rounded-b-3xl bg-gradient-to-b from-gold/20 via-gold/5 to-transparent blur-xl" />
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-3xl border border-gold/30 bg-ivory-deep shadow-[0_30px_80px_-40px_rgba(33,28,22,0.45)]">
          {portrait.status === 'ready' && portrait.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`${portrait.url}?v=${encodeURIComponent(portrait.updatedAt)}`}
              alt={soulmate ? soulmate.character.name : t('solo.result.heroTitle')}
              className="h-full w-full object-cover"
            />
          ) : portrait.status === 'failed' ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-8 text-center">
              <Sparkles className="h-7 w-7 text-gold/60" />
              <p className="text-sm text-ink-soft">{t('solo.result.portraitFailed')}</p>
              <button
                type="button"
                onClick={() => void submitPortrait()}
                className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-gold hover:text-gold"
              >
                <RefreshCw className="h-4 w-4" />
                {t('solo.result.portraitRetry')}
              </button>
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-8 text-center">
              <div className="relative flex h-14 w-14 items-center justify-center">
                <div className="absolute inset-0 animate-pulse rounded-full bg-gold/15" />
                <Loader2 className="h-6 w-6 animate-spin text-gold" />
              </div>
              <p className="text-sm text-ink-soft">
                {portrait.status === 'submitting'
                  ? t('solo.result.portraitGenerating')
                  : t('solo.result.portraitPending')}
              </p>
            </div>
          )}

          {/* 生成中柔光扫过 */}
          {isPortraitBusy && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent" />
          )}

          {/* AI 生成标识 */}
          {portrait.status === 'ready' && (
            <span className="absolute bottom-3 right-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-medium tracking-wide text-white/90 backdrop-blur-sm">
              {t('solo.result.aiGenerated')}
            </span>
          )}
        </div>
      </div>

      {/* 人物名 + 年龄（重新生成后会更新） */}
      {soulmate && (
        <div className="mt-6 text-center">
          <p className="font-[var(--font-display)] text-2xl text-ink">
            {soulmate.character.name}
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            {soulmate.character.age} {t('solo.result.ageUnit')}
          </p>
        </div>
      )}

      {/* 气质标签 */}
      {hero.vibeTraits.filter(Boolean).length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {hero.vibeTraits.filter(Boolean).slice(0, 4).map((trait, i) => (
            <span
              key={`${trait}-${i}`}
              className="rounded-full border border-gold/25 bg-white px-3.5 py-1.5 text-xs font-medium tracking-wide text-ink-soft"
            >
              {trait}
            </span>
          ))}
        </div>
      )}

      {/* 换一张面孔 */}
      {portrait.status === 'ready' && (
        <button
          type="button"
          onClick={handleRegenerate}
          disabled={isPortraitBusy}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw className="h-4 w-4" />
          {t('solo.result.regenerate')}
        </button>
      )}

      {/* 虚构人物声明 */}
      {portrait.status === 'ready' && (
        <p className="mt-3 max-w-[340px] text-center text-[11px] leading-relaxed text-ink-soft/70">
          {t('solo.result.fictionalDisclaimer')}
        </p>
      )}

      {/* 视频区 */}
      <div className="mt-7 w-full max-w-[420px]">
        {video.status === 'succeeded' && video.url ? (
          <div className="space-y-2">
            <video
              src={video.url}
              controls
              playsInline
              className="w-full rounded-2xl border border-gold/25 bg-black/90 shadow-lg"
            />
            <p className="text-center text-xs text-ink-soft">{t('solo.result.videoReady')}</p>
          </div>
        ) : isVideoBusy ? (
          <div className="flex items-center justify-center gap-2 rounded-full border border-gold/20 bg-white px-5 py-3 text-sm text-ink-soft">
            <Loader2 className="h-4 w-4 animate-spin text-gold" />
            {t('solo.result.videoGenerating')}
          </div>
        ) : portrait.status === 'ready' ? (
          <div className="space-y-2 text-center">
            {video.status === 'failed' || video.status === 'expired' ? (
              <p className="text-xs text-ink-soft">{t('solo.result.videoFailed')}</p>
            ) : null}
            <button
              type="button"
              onClick={() => void submitVideo()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium tracking-wide text-[#f6ead0] shadow-[0_12px_32px_-14px_rgba(33,28,22,0.55)] transition-colors hover:bg-[#2c261e]"
            >
              <Play className="h-4 w-4 text-gold-soft" />
              {t('solo.result.makeItMove')}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
