'use client';

import { useState } from 'react';
import React from 'react';
import { useRouter } from 'next/navigation';
import { PhotoUpload, EMPTY_PHOTO_SELECTION, type PhotoSelection } from '@/components/photo-upload';
import { BirthInfoForm, type BirthInfoFormData } from '@/components/birth-info-form';
import { Heart, Sparkles, Brain, Users, Shield, FileText, Zap, Star, Lock, Eye, CheckCircle2, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useI18n } from '@/lib/i18n/context';
import { LanguageSwitcher } from '@/lib/i18n/components/language-switcher';
import { SocialProof } from '@/components/social-proof';
import { HeroShowcase } from '@/components/hero-showcase';

export default function HomePage() {
  const router = useRouter();
  const { t, locale, messages } = useI18n();
  const [photoSelection, setPhotoSelection] = useState<PhotoSelection>(EMPTY_PHOTO_SELECTION);
  const [birthInfo, setBirthInfo] = useState<BirthInfoFormData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [loadingStep, setLoadingStep] = useState(0);

  // 分析等待时的分步提示文案
  const LOADING_STEPS = messages.home.loadingSteps;

  React.useEffect(() => {
    if (!isSubmitting) {
      setLoadingStep(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingStep((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 2200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSubmitting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate photo selection: one couple photo, or both portraits
    const { mode, couple, portrait1, portrait2 } = photoSelection;
    let photoFiles: { photo: File; photo2?: File };
    if (mode === 'couple') {
      if (!couple) {
        setError(t('home.errorNoPhoto'));
        return;
      }
      photoFiles = { photo: couple };
    } else {
      if (!portrait1 || !portrait2) {
        setError(t('home.errorNoPortraits'));
        return;
      }
      photoFiles = { photo: portrait1, photo2: portrait2 };
    }

    if (!birthInfo?.person1BirthDate || !birthInfo?.person2BirthDate) {
      setError(t('home.errorNoBirthDates'));
      return;
    }

    setIsSubmitting(true);

    try {
      // Build form data
      const formData = new FormData();
      formData.append('photo', photoFiles.photo);
      // Second portrait (portraits mode) → API switches to two-image analysis
      if (photoFiles.photo2) {
        formData.append('photo2', photoFiles.photo2);
      }
      formData.append('person1BirthDate', birthInfo.person1BirthDate);
      formData.append('person2BirthDate', birthInfo.person2BirthDate);

      if (birthInfo.person1BirthTime) {
        formData.append('person1BirthTime', birthInfo.person1BirthTime);
      }
      if (birthInfo.person2BirthTime) {
        formData.append('person2BirthTime', birthInfo.person2BirthTime);
      }

      // Generation language for AI prose + stored result locale
      formData.append('locale', locale);

      // Send request
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      // Guard against non-JSON responses (e.g. a platform error HTML page)
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        if (response.status === 413) {
          throw new Error(t('home.errorPhotoTooLarge'));
        }
        throw new Error(t('home.errorServer'));
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || t('home.errorAnalysisFailed'));
      }

      const result = await response.json();

      // Navigate to result page
      const resultData = encodeURIComponent(JSON.stringify(result));
      router.push(`/result/${result.sessionId}?data=${resultData}`);

    } catch (err) {
      console.error('Submission failed:', err);
      setError(err instanceof Error ? err.message : t('home.errorSubmitFailed'));
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory">
      {/* Top bar: brand logo (left) + language switcher (right) */}
      <header className="absolute top-0 inset-x-0 z-30 flex items-center justify-between p-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Image
            src="/logo.png"
            alt="PhotoMatchDestiny"
            width={48}
            height={48}
            priority
            className="h-10 w-10 sm:h-12 sm:w-12 object-contain drop-shadow-sm"
          />
          <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-ink">
            PhotoMatchDestiny
          </span>
        </div>
        <LanguageSwitcher />
      </header>

      {/* Hero Section — one full-bleed film: couple on the right, text floats on the left */}
      <div className="relative min-h-screen overflow-hidden bg-ivory">
        {/* The single wide video fills the whole hero; analysis overlay rides over the couple */}
        <HeroShowcase />

        {/* Subtle gold aura — one soft radial, no clutter */}
        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              'radial-gradient(60% 50% at 70% 30%, rgba(176,138,70,0.08), transparent 70%)',
          }}
        />

        {/* Content layer — text column on the left */}
        <div className="relative z-10 flex min-h-screen items-center">
          <div className="mx-auto w-full max-w-7xl px-6 sm:px-8 py-24 lg:py-20">
            <div className="max-w-2xl space-y-8 text-center lg:text-left [text-shadow:_0_1px_18px_rgba(247,244,238,0.85)]">
              {/* Eyebrow tagline */}
              <div className="flex items-center justify-center lg:justify-start gap-3">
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

              {/* CTA Button */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    document.getElementById('upload-section')?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start'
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

              {/* Social proof — stars + couple count + trust line */}
              <SocialProof />

              {/* Bottom Icons */}
              <div className="flex items-center justify-center lg:justify-start gap-8 lg:gap-12 pt-6">
                <div className="flex flex-col items-center gap-2 hover:-translate-y-0.5 transition-transform">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-white flex items-center justify-center border border-gold/30 shadow-sm">
                    <svg className="w-6 h-6 lg:w-7 lg:h-7 text-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                      <circle cx="8.5" cy="8.5" r="1.5"/>
                      <polyline points="21 15 16 10 5 21"/>
                    </svg>
                  </div>
                  <span className="text-xs lg:text-sm font-medium text-ink-soft">{t('home.badgeUpload')}</span>
                </div>

                <div className="flex flex-col items-center gap-2 hover:-translate-y-0.5 transition-transform">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-white flex items-center justify-center border border-gold/30 shadow-sm">
                    <Sparkles className="w-6 h-6 lg:w-7 lg:h-7 text-gold" />
                  </div>
                  <span className="text-xs lg:text-sm font-medium text-ink-soft">{t('home.badgeMatch')}</span>
                </div>

                <div className="flex flex-col items-center gap-2 hover:-translate-y-0.5 transition-transform">
                  <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-white flex items-center justify-center border border-gold/30 shadow-sm">
                    <Star className="w-6 h-6 lg:w-7 lg:h-7 text-gold" fill="currentColor" />
                  </div>
                  <span className="text-xs lg:text-sm font-medium text-ink-soft">{t('home.badgeDestiny')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator (desktop only — avoids overlapping stacked mobile content) */}
        <div className="hidden lg:block absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce">
          <div className="flex flex-col items-center gap-2 text-ink-soft">
            <span className="text-xs font-medium tracking-widest uppercase">{t('home.scrollHint')}</span>
            <svg className="w-6 h-10" viewBox="0 0 24 40">
              <rect x="8" y="5" width="8" height="30" rx="4" fill="none" stroke="currentColor" strokeWidth="1.6"/>
              <circle cx="12" cy="12" r="2" fill="currentColor">
                <animate attributeName="cy" values="12;25;12" dur="2s" repeatCount="indefinite" />
              </circle>
            </svg>
          </div>
        </div>
      </div>

      {/* Upload Form Section */}
      <div id="upload-section" className="gradient-warm py-20">
        <div className="container mx-auto max-w-5xl px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ink mb-4">
              {t('home.startTitle')}
            </h2>
            <p className="text-lg text-ink-soft max-w-2xl mx-auto">
              {t('home.startSubtitle')}
            </p>
          </div>

          {/* Analysis Form */}
          <form onSubmit={handleSubmit} className="space-y-8 mb-12">
            <div className="card-airbnb p-8 sm:p-10">
              <PhotoUpload
                onChange={setPhotoSelection}
                error={
                  error &&
                  (photoSelection.mode === 'couple'
                    ? !photoSelection.couple
                    : !photoSelection.portrait1 || !photoSelection.portrait2)
                    ? t(photoSelection.mode === 'couple' ? 'home.errorNoPhoto' : 'home.errorNoPortraits')
                    : ''
                }
              />
            </div>

            <div className="card-airbnb p-8 sm:p-10">
              <BirthInfoForm onDataChange={setBirthInfo} />
            </div>

            {error && (
              <div className="rounded-2xl bg-red-50 border border-red-100 p-6 text-center text-red-600 font-medium">
                {error}
              </div>
            )}

            <div className="flex flex-col items-center gap-4 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center min-w-[240px] h-[56px] rounded-full
                         bg-ink text-[#f6ead0] text-base font-medium tracking-wide
                         shadow-[0_14px_40px_-12px_rgba(33,28,22,0.55)]
                         hover:bg-[#2c261e] transition-colors duration-200
                         disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-3">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#f6ead0] border-t-transparent"></div>
                    <span>{t('home.analyzing')}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-5 w-5 text-gold-soft" />
                    <span>{t('home.startAnalysis')}</span>
                  </div>
                )}
              </button>

              {isSubmitting && (
                <div className="flex items-center gap-2 text-sm text-ink-soft min-h-[20px] transition-opacity">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-soft opacity-75"></span>
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-gold"></span>
                  </span>
                  <span key={loadingStep} className="animate-fade-in">{LOADING_STEPS[loadingStep]}</span>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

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
                      <div className="bg-gradient-to-r from-gold to-gold-soft h-2.5 rounded-full" style={{width: '87%'}}></div>
                    </div>
                    <p className="text-sm text-ink-soft">
                      {t('home.exampleOverallDesc')}
                    </p>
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
            <p className="text-lg text-ink-soft max-w-2xl mx-auto">
              {t('home.howSubtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="card-airbnb p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-6">
                <Eye className="h-8 w-8 text-gold" />
              </div>
              <h3 className="text-xl font-semibold text-ink mb-3">{t('home.howStep1Title')}</h3>
              <p className="text-ink-soft leading-relaxed">
                {t('home.howStep1Desc')}
              </p>
            </div>

            {/* Step 2 */}
            <div className="card-airbnb p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-6">
                <Star className="h-8 w-8 text-gold" />
              </div>
              <h3 className="text-xl font-semibold text-ink mb-3">{t('home.howStep2Title')}</h3>
              <p className="text-ink-soft leading-relaxed">
                {t('home.howStep2Desc')}
              </p>
            </div>

            {/* Step 3 */}
            <div className="card-airbnb p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mx-auto mb-6">
                <FileText className="h-8 w-8 text-gold" />
              </div>
              <h3 className="text-xl font-semibold text-ink mb-3">{t('home.howStep3Title')}</h3>
              <p className="text-ink-soft leading-relaxed">
                {t('home.howStep3Desc')}
              </p>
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
            <p className="text-lg text-ink-soft max-w-2xl mx-auto">
              {t('home.featuresSubtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* AI Photo Analysis */}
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
                        <span><strong className="text-ink font-semibold">{item.label}</strong> {item.desc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Face Reading */}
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
                        <span><strong className="text-ink font-semibold">{item.label}</strong> {item.desc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* BaZi Astrology */}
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
                        <span><strong className="text-ink font-semibold">{item.label}</strong> {item.desc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* PDF Report */}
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
                        <span><strong className="text-ink font-semibold">{item.label}</strong> {item.desc}</span>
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
            <p className="text-lg text-ink-soft max-w-2xl mx-auto">
              {t('home.privacySubtitle')}
            </p>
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
            <p className="text-sm text-ink-soft leading-relaxed">
              {t('home.disclaimerExtra')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
