'use client';

import { useSearchParams, useParams } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { OverallResult } from '@/types/analysis';
import { OverallScore } from '@/components/result-cards/overall-score';
import { AIAnalysisCard } from '@/components/result-cards/ai-analysis';
import { BaziAnalysisCard } from '@/components/result-cards/bazi-analysis';
import { ZodiacAnalysisCard } from '@/components/result-cards/zodiac-analysis';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Download, Lightbulb, Heart } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShareButton } from '@/components/share-button';
import { ChallengeButton } from '@/components/challenge-button';
import { GoogleAnalytics, Analytics } from '@/components/analytics';
import { useI18n } from '@/lib/i18n/context';
import { LanguageSwitcher } from '@/lib/i18n/components/language-switcher';
import { isLocale } from '@/lib/i18n/config';
import { buildRecommendations } from '@/lib/i18n/prose/recommendations';

export default function ResultPage() {
  const searchParams = useSearchParams();
  const params = useParams();
  const { t, locale, setLocale } = useI18n();
  const [result, setResult] = useState<OverallResult | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    // 优先从 URL 参数读取数据（刚完成分析、同一会话内跳转）
    const dataParam = searchParams.get('data');
    if (dataParam) {
      try {
        const decoded = decodeURIComponent(dataParam);
        const parsed = JSON.parse(decoded);

        // 确保 sessionId 存在（从路径参数回退）
        if (!parsed.sessionId && params.sessionId) {
          parsed.sessionId = params.sessionId;
        }

        setResult(parsed);

        // 追踪分析完成事件
        Analytics.trackAnalysisComplete(parsed.overallScore);
        return;
      } catch (error) {
        console.error('解析结果数据失败:', error);
        Analytics.trackError('Failed to parse result data');
      }
    }

    // 没有 data 参数（分享链接场景）：按 sessionId 从服务端读取
    const sessionId = params.sessionId as string | undefined;
    if (!sessionId) {
      setNotFound(true);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`/api/result/${sessionId}`);
        if (!response.ok) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const parsed = await response.json();
        if (!cancelled) {
          setResult(parsed);
          Analytics.trackAnalysisComplete(parsed.overallScore);
        }
      } catch (error) {
        console.error('读取结果失败:', error);
        if (!cancelled) setNotFound(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [searchParams, params.sessionId]);

  // Adopt the generation locale of a shared result on first load so the first
  // paint (chrome + computed prose + frozen AI prose) is consistent. Visitors
  // can still switch afterward.
  const adoptedLocale = useRef(false);
  useEffect(() => {
    if (result && isLocale(result.locale) && !adoptedLocale.current) {
      adoptedLocale.current = true;
      setLocale(result.locale);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.locale]);

  const handleDownloadPDF = async () => {
    if (!result) return;

    setIsDownloading(true);
    try {
      // 追踪 PDF 下载
      Analytics.trackPDFDownload();
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...result, locale }),
      });

      if (!response.ok) {
        let message = t('result.pdfError');
        try {
          const errorData = await response.json();
          if (errorData?.error) message = errorData.error;
        } catch {
          // 响应不是 JSON，沿用默认文案
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `compatibility-report-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('下载 PDF 失败:', error);
      alert(error instanceof Error ? error.message : t('result.downloadError'));
    } finally {
      setIsDownloading(false);
    }
  };

  if (!result) {
    if (notFound) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-white">
          <div className="mx-auto max-w-md px-6 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-pink-50">
              <Heart className="h-8 w-8 text-pink-400" />
            </div>
            <h1 className="mb-2 text-xl font-semibold text-gray-800">
              {t('result.notFoundTitle')}
            </h1>
            <p className="mb-6 text-sm text-gray-500">
              {t('result.notFoundBody')}
            </p>
            <Link href="/">
              <button className="rounded-xl bg-pink-500 px-6 py-3 font-medium text-white transition-colors hover:bg-pink-600">
                {t('result.notFoundCta')}
              </button>
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-pink-100"></div>
            <div className="absolute inset-0 rounded-full border-4 border-pink-500 border-t-transparent animate-spin"></div>
          </div>
          <p className="text-lg font-medium text-gray-700">{t('result.loading')}</p>
          <p className="text-sm text-gray-500 mt-2">{t('result.loadingHint')}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <GoogleAnalytics />
      {/* Soft neutral canvas */}
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
        {/* Top Navigation Bar - frosted glass */}
        <div className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/70 backdrop-blur-xl">
          <div className="container mx-auto max-w-5xl px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <Link href="/">
                <button className="flex items-center gap-2 rounded-xl px-4 py-2 transition-colors hover:bg-slate-100">
                  <ArrowLeft className="h-4 w-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-700">{t('nav.backToHome')}</span>
                </button>
              </Link>

              <div className="flex items-center gap-3">
                <LanguageSwitcher />
                <ShareButton
                  score={result.overallScore}
                  sessionId={result.sessionId}
                />
                <button
                  onClick={handleDownloadPDF}
                  disabled={isDownloading}
                  className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 font-medium text-white transition-all hover:bg-slate-700 disabled:opacity-50"
                >
                  {isDownloading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                      <span className="hidden sm:inline">{t('nav.generating')}</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span className="hidden sm:inline">{t('nav.download')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-12">
          {/* Hero Score Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <OverallScore score={result.overallScore} rating={result.rating} />
          </motion.div>

          {/* Challenge CTA — prime spot right under the score for virality */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mb-8"
          >
            <ChallengeButton score={result.overallScore} sessionId={result.sessionId} />
          </motion.div>

          {/* Analysis Sections */}
          <div className="space-y-6">
            {/* AI Analysis Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <AIAnalysisCard analysis={result.aiAnalysis} />
            </motion.div>

            {/* Zodiac Analysis Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <ZodiacAnalysisCard analysis={result.zodiacAnalysis} />
            </motion.div>

            {/* BaZi Analysis Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <BaziAnalysisCard analysis={result.baziAnalysis} />
            </motion.div>

            {/* Recommendations Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="rounded-[28px] border border-slate-200/70 bg-white/70 p-6 backdrop-blur-xl shadow-[0_6px_30px_rgba(15,23,42,0.05)] sm:p-8"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="mb-4 text-xl font-semibold text-slate-900">
                    {t('result.insightsTitle')}
                  </h3>
                  <ul className="space-y-3">
                    {buildRecommendations(result, locale).slice(0, 5).map((rec, i) => (
                      <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-600">
                        <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-rose-400" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>

            {/* Disclaimer */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="py-8 text-center"
            >
              <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-400">
                <strong className="font-semibold text-slate-500">{t('result.disclaimerLabel')}</strong>
                {t('result.disclaimerBody')}
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}
