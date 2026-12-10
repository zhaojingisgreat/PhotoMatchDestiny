'use client';

/**
 * 首页：Hero 首屏 + 入口区双门（页内切换表单）+ 营销模块。
 * 全站只有首页与分析结果页两个网页：双门不再跳转，选中即在入口区就地展开表单。
 */

import { useState } from 'react';
import Image from 'next/image';
import {
  Sparkles,
  Star,
  ArrowRight,
  Eye,
  Brain,
  Heart,
  CheckCircle2,
  FileText,
  Users,
  Zap,
  Shield,
  Lock,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { SiteNav } from '@/components/site-nav';
import { HeroShowcase } from '@/components/hero-showcase';
import { SocialProof } from '@/components/social-proof';
import { EntrySection, type EntryMode } from '@/components/entry-section';

export default function HomePage() {
  const { t, messages } = useI18n();
  const [mode, setMode] = useState<EntryMode>('couple');

  return (
    <div className="min-h-screen bg-ivory">
      {/* Hero — 原首屏整屏视频 + 左列文案 */}
      <section className="relative min-h-screen overflow-hidden bg-ivory">
        <HeroShowcase />

        {/* 柔和金晕 */}
        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              'radial-gradient(60% 50% at 70% 30%, rgba(176,138,70,0.08), transparent 70%)',
          }}
        />

        <SiteNav variant="overlay" active={mode} onSelectDoor={setMode} />

        <div className="relative z-10 flex min-h-screen items-center">
          <div className="mx-auto w-full max-w-7xl px-6 py-24 sm:px-8 lg:py-20">
            <div className="max-w-2xl space-y-8 text-center [text-shadow:_0_1px_18px_rgba(247,244,238,0.85)] lg:text-left">
              {/* Eyebrow tagline */}
              <div className="flex items-center justify-center gap-3 lg:justify-start">
                <span className="h-px w-8 bg-gold/50" />
                <p className="text-gold font-medium tracking-[0.35em] text-[11px] sm:text-xs uppercase">
                  {t('home.tagline')}
                </p>
              </div>

              {/* Wordmark */}
              <div>
                <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.05]">
                  <span className="text-ink">Photo</span>
                  <span className="text-gold">Match</span>
                  <span className="text-ink">Destiny</span>
                </h1>
                <div className="mt-5 flex justify-center lg:justify-start">
                  <span className="h-px w-20 bg-gradient-to-r from-gold to-transparent" />
                </div>
              </div>

              {/* Taglines */}
              <div className="space-y-2">
                <p className="font-display text-2xl sm:text-3xl lg:text-4xl text-ink leading-snug">
                  {t('home.heroLine1')}
                </p>
                <p className="font-display italic text-xl sm:text-2xl lg:text-3xl text-gold">
                  {t('home.heroLine2')}
                </p>
              </div>

              {/* CTA — 滚动到入口区 */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    document.getElementById('upload-section')?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }}
                  className="group inline-flex items-center gap-3 px-9 lg:px-10 py-4 lg:py-[18px] rounded-full
                           bg-ink text-[#f6ead0] text-base lg:text-lg font-medium tracking-wide
                           shadow-[0_14px_40px_-12px_rgba(33,28,22,0.55)]
                           hover:bg-[#2c261e] hover:shadow-[0_18px_48px_-12px_rgba(33,28,22,0.6)]
                           transition-all duration-300"
                >
                  <Sparkles className="w-5 h-5 text-gold-soft" />
                  <span>{t('home.cta')}</span>
                  <ArrowRight className="w-5 h-5 text-gold-soft group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              <SocialProof />

              {/* 底部三项 */}
              <div className="flex items-center justify-center lg:justify-start gap-8 lg:gap-12 pt-6">
                <div className="flex flex-col items-center gap-2 hover:-translate-y-0.5 transition-transform">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-white flex items-center justify-center border border-gold/30 shadow-sm">
                    <svg
                      className="w-6 h-6 lg:w-7 lg:h-7 text-gold"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                  </div>
                  <span className="text-xs lg:text-sm font-medium text-ink-soft">
                    {t('home.badgeUpload')}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-2 hover:-translate-y-0.5 transition-transform">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-white flex items-center justify-center border border-gold/30 shadow-sm">
                    <Sparkles className="w-6 h-6 lg:w-7 lg:h-7 text-gold" />
                  </div>
                  <span className="text-xs lg:text-sm font-medium text-ink-soft">
                    {t('home.badgeMatch')}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-2 hover:-translate-y-0.5 transition-transform">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-white flex items-center justify-center border border-gold/30 shadow-sm">
                    <Star className="w-6 h-6 lg:w-7 lg:h-7 text-gold" fill="currentColor" />
                  </div>
                  <span className="text-xs lg:text-sm font-medium text-ink-soft">
                    {t('home.badgeDestiny')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 滚动提示（仅桌面） */}
        <div className="hidden lg:block absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce">
          <div className="flex flex-col items-center gap-2 text-ink-soft">
            <span className="text-xs font-medium tracking-widest uppercase">
              {t('home.scrollHint')}
            </span>
            <svg className="w-6 h-10" viewBox="0 0 24 40">
              <rect
                x="8"
                y="5"
                width="8"
                height="30"
                rx="4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <circle cx="12" cy="12" r="2" fill="currentColor">
                <animate attributeName="cy" values="12;25;12" dur="2s" repeatCount="indefinite" />
              </circle>
            </svg>
          </div>
        </div>
      </section>

      {/* 入口区 — 双门页内切换 + 就地表单 */}
      <section id="upload-section" className="gradient-warm py-20">
        <div className="container mx-auto max-w-6xl px-4">
          <EntrySection mode={mode} onModeChange={setMode} />
        </div>
      </section>

      {/* Example Analysis Section */}
      <div className="bg-ivory-deep py-20">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-4">
              {t('home.exampleTitle')}
            </h2>
            <p className="text-lg text-ink-soft max-w-2xl mx-auto">
              {t('home.exampleSubtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Example Photo */}
            <div className="card-airbnb overflow-hidden">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/example-couple.png"
                  alt={t('home.examplePhotoAlt')}
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </div>

            {/* Analysis Results Preview */}
            <div className="space-y-6">
              <div className="card-airbnb p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="h-6 w-6 text-gold" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-lg font-semibold text-ink">{t('home.exampleOverall')}</h4>
                      <span className="font-display text-2xl font-bold text-gold">87%</span>
                    </div>
                    <div className="w-full bg-ink/5 rounded-full h-2.5 mb-3">
                      <div
                        className="bg-gradient-to-r from-gold to-gold-soft h-2.5 rounded-full"
                        style={{ width: '87%' }}
                      ></div>
                    </div>
                    <p className="text-sm text-ink-soft">{t('home.exampleOverallDesc')}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="card-airbnb p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Eye className="h-5 w-5 text-gold" />
                    <h5 className="font-semibold text-ink">{t('home.exampleAppearance')}</h5>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-gold">92</span>
                    <span className="text-sm text-ink-soft">/100</span>
                  </div>
                  <p className="text-xs text-ink-soft mt-2">{t('home.exampleAppearanceDesc')}</p>
                </div>

                <div className="card-airbnb p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="h-5 w-5 text-gold" />
                    <h5 className="font-semibold text-ink">{t('home.examplePersonality')}</h5>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-gold">85</span>
                    <span className="text-sm text-ink-soft">/100</span>
                  </div>
                  <p className="text-xs text-ink-soft mt-2">{t('home.examplePersonalityDesc')}</p>
                </div>

                <div className="card-airbnb p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Heart className="h-5 w-5 text-gold" fill="currentColor" />
                    <h5 className="font-semibold text-ink">{t('home.exampleIntimacy')}</h5>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-gold">90</span>
                    <span className="text-sm text-ink-soft">/100</span>
                  </div>
                  <p className="text-xs text-ink-soft mt-2">{t('home.exampleIntimacyDesc')}</p>
                </div>

                <div className="card-airbnb p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="h-5 w-5 text-gold" />
                    <h5 className="font-semibold text-ink">{t('home.exampleBazi')}</h5>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-gold">82</span>
                    <span className="text-sm text-ink-soft">/100</span>
                  </div>
                  <p className="text-xs text-ink-soft mt-2">{t('home.exampleBaziDesc')}</p>
                </div>
              </div>

              <div className="card-airbnb p-5 bg-gold/5 border border-gold/20">
                <p className="font-display text-base text-ink/80 italic leading-relaxed">
                  {t('home.exampleQuote')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="bg-white/70 py-20">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-4">
              {t('home.howTitle')}
            </h2>
            <p className="text-lg text-ink-soft max-w-2xl mx-auto">{t('home.howSubtitle')}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="card-airbnb p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-6">
                <Eye className="h-8 w-8 text-gold" />
              </div>
              <h3 className="text-xl font-semibold text-ink mb-3">{t('home.howStep1Title')}</h3>
              <p className="text-ink-soft leading-relaxed">{t('home.howStep1Desc')}</p>
            </div>

            <div className="card-airbnb p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-6">
                <Star className="h-8 w-8 text-gold" />
              </div>
              <h3 className="text-xl font-semibold text-ink mb-3">{t('home.howStep2Title')}</h3>
              <p className="text-ink-soft leading-relaxed">{t('home.howStep2Desc')}</p>
            </div>

            <div className="card-airbnb p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-6">
                <FileText className="h-8 w-8 text-gold" />
              </div>
              <h3 className="text-xl font-semibold text-ink mb-3">{t('home.howStep3Title')}</h3>
              <p className="text-ink-soft leading-relaxed">{t('home.howStep3Desc')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Features */}
      <div className="py-20">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-4">
              {t('home.featuresTitle')}
            </h2>
            <p className="text-lg text-ink-soft max-w-2xl mx-auto">{t('home.featuresSubtitle')}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="card-airbnb p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center flex-shrink-0">
                  <Brain className="h-6 w-6 text-gold" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-ink mb-3">{t('home.featureAiTitle')}</h3>
                  <ul className="space-y-2 text-ink-soft">
                    {messages.home.featureAiItems.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-gold mt-1">•</span>
                        <span>
                          <strong className="text-ink font-semibold">{item.label}</strong>{' '}
                          {item.desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="card-airbnb p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center flex-shrink-0">
                  <Users className="h-6 w-6 text-gold" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-ink mb-3">{t('home.featureFaceTitle')}</h3>
                  <ul className="space-y-2 text-ink-soft">
                    {messages.home.featureFaceItems.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-gold mt-1">•</span>
                        <span>
                          <strong className="text-ink font-semibold">{item.label}</strong>{' '}
                          {item.desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="card-airbnb p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-6 w-6 text-gold" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-ink mb-3">{t('home.featureBaziTitle')}</h3>
                  <ul className="space-y-2 text-ink-soft">
                    {messages.home.featureBaziItems.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-gold mt-1">•</span>
                        <span>
                          <strong className="text-ink font-semibold">{item.label}</strong>{' '}
                          {item.desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="card-airbnb p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-6 w-6 text-gold" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-ink mb-3">{t('home.featurePdfTitle')}</h3>
                  <ul className="space-y-2 text-ink-soft">
                    {messages.home.featurePdfItems.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-gold mt-1">•</span>
                        <span>
                          <strong className="text-ink font-semibold">{item.label}</strong>{' '}
                          {item.desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy & Security */}
      <div className="bg-white/70 py-20">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="text-center mb-12">
            <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-6">
              <Shield className="h-8 w-8 text-gold" />
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-4">
              {t('home.privacyTitle')}
            </h2>
            <p className="text-lg text-ink-soft max-w-2xl mx-auto">{t('home.privacySubtitle')}</p>
          </div>

          <div className="card-airbnb p-10">
            <div className="space-y-6 text-ink-soft">
              {messages.home.privacyItems.map((item, i) => (
                <div key={i} className="flex items-start gap-4">
                  <Lock className="h-6 w-6 text-gold flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="text-lg font-semibold text-ink mb-2">{item.title}</h4>
                    <p className="leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="py-16">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="rounded-2xl bg-white/70 p-8 text-center">
            <p className="text-sm text-ink-soft mb-3 leading-relaxed">
              <strong className="font-semibold text-ink">{t('home.disclaimerLabel')}</strong>
              {t('home.disclaimerBody')}
            </p>
            <p className="text-sm text-ink-soft leading-relaxed">{t('home.disclaimerExtra')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
