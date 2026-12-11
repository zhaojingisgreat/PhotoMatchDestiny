'use client';

/**
 * 单人「正缘画像」结果页。
 *
 * 客户端组件：按 sessionId 读取结果、adopt 生成语言，
 * 渲染拱形画像（自动生成 + 视频）、九宫格（① ② 免费，其余锁定）、分享解锁。
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Heart } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { LanguageSwitcher } from '@/lib/i18n/components/language-switcher';
import { isLocale } from '@/lib/i18n/config';
import type { SoloResult } from '@/types/solo';
import { PortraitHero } from '@/components/solo-result/portrait-hero';
import { CellsGrid } from '@/components/solo-result/cells-grid';
import { UnlockGate } from '@/components/solo-result/unlock-gate';

export default function SoloResultPage() {
  const params = useParams();
  const sessionId = params.sessionId as string | undefined;
  const { t, setLocale } = useI18n();

  const [result, setResult] = useState<SoloResult | null>(null);
  const [notFound, setNotFound] = useState(false);

  // 读取结果（供解锁后刷新复用）
  const load = useCallback(async () => {
    if (!sessionId) {
      setNotFound(true);
      return;
    }
    try {
      const res = await fetch(`/api/solo/result/${sessionId}`);
      if (!res.ok) {
        setNotFound(true);
        return;
      }
      const data = (await res.json()) as SoloResult;
      setResult(data);
    } catch {
      setNotFound(true);
    }
  }, [sessionId]);

  // 首次加载：在 effect 内联拉取（带 cancelled guard）
  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/solo/result/${sessionId}`);
        if (!res.ok) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const data = (await res.json()) as SoloResult;
        if (!cancelled) setResult(data);
      } catch {
        if (!cancelled) setNotFound(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  // 采用生成时的语言，仅首次
  const adoptedLocale = useRef(false);
  useEffect(() => {
    if (result && isLocale(result.locale) && !adoptedLocale.current) {
      adoptedLocale.current = true;
      setLocale(result.locale);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.locale]);

  const handlePortraitChange = useCallback((portrait: SoloResult['portrait']) => {
    setResult((prev) => (prev ? { ...prev, portrait } : prev));
  }, []);

  const handleVideoChange = useCallback((video: SoloResult['video']) => {
    setResult((prev) => (prev ? { ...prev, video } : prev));
  }, []);

  const scrollToUnlock = useCallback(() => {
    document.getElementById('solo-unlock')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  // 加载态
  if (!result) {
    if (notFound || !sessionId) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-ivory">
          <div className="mx-auto max-w-md px-6 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gold/10">
              <Heart className="h-8 w-8 text-gold" />
            </div>
            <h1 className="mb-2 font-[var(--font-display)] text-2xl text-ink">
              {t('solo.result.notFoundTitle')}
            </h1>
            <p className="mb-6 text-sm text-ink-soft">{t('solo.result.notFoundBody')}</p>
            <Link
              href="/"
              className="inline-flex rounded-full bg-ink px-6 py-3 text-sm font-medium text-[#f6ead0] transition-colors hover:bg-[#2c261e]"
            >
              {t('solo.result.notFoundCta')}
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <div className="text-center">
          <div className="relative mx-auto mb-6 h-16 w-16">
            <div className="absolute inset-0 rounded-full border-4 border-gold/15" />
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-gold border-t-transparent" />
          </div>
          <p className="font-[var(--font-display)] text-xl text-ink">{t('solo.result.loading')}</p>
          <p className="mx-auto mt-2 max-w-xs text-sm text-ink-soft">{t('solo.result.loadingHint')}</p>
        </div>
      </div>
    );
  }

  const { analysis, portrait, video, unlock } = result;

  return (
    <div className="min-h-screen bg-ivory">
      {/* 顶栏 */}
      <div className="sticky top-0 z-50 border-b border-ink/10 bg-ivory/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('nav.backToHome')}
          </Link>
          <LanguageSwitcher />
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        {/* Hero 文案 */}
        <div className="mb-9 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            {t('solo.result.heroEyebrow')}
          </p>
          <h1 className="mt-3 font-[var(--font-display)] text-3xl leading-tight text-ink sm:text-4xl">
            {t('solo.result.heroTitle')}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
            {t('solo.result.heroSubtitle')}
          </p>
        </div>

        {/* 拱形画像 + 视频 */}
        <PortraitHero
          sessionId={result.sessionId}
          portrait={portrait}
          video={video}
          hero={analysis.hero}
          onPortraitChange={handlePortraitChange}
          onVideoChange={handleVideoChange}
        />

        {/* 九宫格 */}
        <section className="mt-16">
          <div className="mb-6 text-center">
            <h2 className="font-[var(--font-display)] text-2xl text-ink">
              {t('solo.result.cellsTitle')}
            </h2>
            {!unlock.shared && (
              <p className="mt-2 text-sm text-ink-soft">{t('solo.result.cellsSubtitle')}</p>
            )}
          </div>

          <CellsGrid
            cells={analysis.cells}
            shared={unlock.shared}
            onRequestUnlock={scrollToUnlock}
          />
        </section>

        {/* 分享解锁 */}
        {!unlock.shared && (
          <section id="solo-unlock" className="mt-10 scroll-mt-24">
            <UnlockGate sessionId={result.sessionId} onUnlocked={load} />
          </section>
        )}

        {/* 页脚 */}
        <p className="mt-14 text-center text-xs text-ink-soft/70">{t('solo.result.poweredBy')}</p>
      </main>
    </div>
  );
}
