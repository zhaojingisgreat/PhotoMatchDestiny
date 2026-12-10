'use client';

/**
 * 首页入口区：双门作为页内切换标签，选中后在下方就地展开对应表单。
 * 双人门 → 提交后跳转分析结果页；单人门 → 骨架版本（提示即将开放）。
 */

import { useState } from 'react';
import React from 'react';
import { useRouter } from 'next/navigation';
import { PhotoUpload, EMPTY_PHOTO_SELECTION, type PhotoSelection } from '@/components/photo-upload';
import { BirthInfoForm, type BirthInfoFormData } from '@/components/birth-info-form';
import { Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { DoorCard } from './door-card';
import { SoloDossierForm } from './solo-dossier-form';
import { DestinyTicker } from './destiny-ticker';

export type EntryMode = 'solo' | 'couple';

export interface EntrySectionProps {
  mode: EntryMode;
  onModeChange: (mode: EntryMode) => void;
}

export function EntrySection({ mode, onModeChange }: EntrySectionProps) {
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
    const { couple, portrait1, portrait2 } = photoSelection;
    let photoFiles: { photo: File; photo2?: File };
    if (photoSelection.mode === 'couple') {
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
      const resultData = encodeURIComponent(JSON.stringify(result));
      router.push(`/result/${result.sessionId}?data=${resultData}`);
    } catch (err) {
      console.error('Submission failed:', err);
      setError(err instanceof Error ? err.message : t('home.errorSubmitFailed'));
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-12 text-center">
        <h2 className="mb-4 font-display text-3xl font-semibold text-ink sm:text-4xl">
          {t('home.dual.sectionTitle')}
        </h2>
        <p className="mx-auto max-w-2xl text-lg text-ink-soft">
          {t('home.dual.sectionSubtitle')}
        </p>
      </div>

      {/* 双门：页内切换标签 */}
      <div className="grid gap-5 sm:grid-cols-2" role="tablist" aria-label={t('home.dual.sectionTitle')}>
        <DoorCard
          numeral="Ⅰ"
          eyebrow={t('home.dual.soloEyebrow')}
          title={t('home.dual.soloTitle')}
          description={t('home.dual.soloDescription')}
          cta={t('home.dual.soloCta')}
          door="solo"
          variant="portrait"
          imageAlt={t('home.dual.soloImageAlt')}
          selected={mode === 'solo'}
          onSelect={() => onModeChange('solo')}
        />
        <DoorCard
          numeral="Ⅱ"
          eyebrow={t('home.dual.coupleEyebrow')}
          title={t('home.dual.coupleTitle')}
          description={t('home.dual.coupleDescription')}
          cta={t('home.dual.coupleCta')}
          door="couple"
          variant="couple"
          imageAlt={t('home.dual.coupleImageAlt')}
          selected={mode === 'couple'}
          onSelect={() => onModeChange('couple')}
        />
      </div>

      {/* 表单面板：随门切换，隐藏在下方保留已填内容 */}
      <div className="mt-10">
        {/* 双人门表单 */}
        <div className={mode === 'couple' ? 'animate-fade-in' : 'hidden'} aria-hidden={mode !== 'couple'}>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="card-airbnb space-y-8 p-8 sm:p-10">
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

              <div className="h-px bg-ink/5" aria-hidden />

              <BirthInfoForm onDataChange={setBirthInfo} />
            </div>

            {error && (
              <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center font-medium text-red-600">
                {error}
              </div>
            )}

            <div className="flex flex-col items-center gap-4 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-[56px] min-w-[240px] items-center justify-center rounded-full
                         bg-ink text-base font-medium tracking-wide text-[#f6ead0]
                         shadow-[0_14px_40px_-12px_rgba(33,28,22,0.55)]
                         transition-colors duration-200 hover:bg-[#2c261e]
                         disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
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
                <div className="flex min-h-[20px] items-center gap-2 text-sm text-ink-soft transition-opacity">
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

        {/* 单人门表单（骨架） */}
        <div className={mode === 'solo' ? 'animate-fade-in' : 'hidden'} aria-hidden={mode !== 'solo'}>
          <SoloDossierForm />
        </div>
      </div>

      <div className="mt-10">
        <DestinyTicker />
      </div>

      <p className="mt-5 text-center text-xs text-ink-soft/80">
        {t('home.dual.disclaimer')}
      </p>
    </div>
  );
}
