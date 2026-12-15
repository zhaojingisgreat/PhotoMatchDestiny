'use client';

/**
 * 单人门表单：上传单人照 + 生日（可选时辰）+ 想看的性别 + 理想年龄区间
 * + 文化背景 + 五档外貌风格偏好。
 * 提交 → POST /api/solo/analyze → 跳转 /solo/result/[sessionId]。
 */

import { useMemo, useState } from 'react';
import React from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Loader2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { PhotoUpload, EMPTY_PHOTO_SELECTION, type PhotoSelection } from '@/components/photo-upload';
import type { CulturalStyle, StylePreference } from '@/types/solo';

// 12 时辰（与双人表单一致）
const SHICHEN_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: '' },
  { value: '00:00', label: '子 Zǐ · 23:00–01:00' },
  { value: '02:00', label: '丑 Chǒu · 01:00–03:00' },
  { value: '04:00', label: '寅 Yín · 03:00–05:00' },
  { value: '06:00', label: '卯 Mǎo · 05:00–07:00' },
  { value: '08:00', label: '辰 Chén · 07:00–09:00' },
  { value: '10:00', label: '巳 Sì · 09:00–11:00' },
  { value: '12:00', label: '午 Wǔ · 11:00–13:00' },
  { value: '14:00', label: '未 Wèi · 13:00–15:00' },
  { value: '16:00', label: '申 Shēn · 15:00–17:00' },
  { value: '18:00', label: '酉 Yǒu · 17:00–19:00' },
  { value: '20:00', label: '戌 Xū · 19:00–21:00' },
  { value: '22:00', label: '亥 Hài · 21:00–23:00' },
];

type Gender = 'male' | 'female';

export function SoloDossierForm() {
  const { t, locale } = useI18n();
  const router = useRouter();

  const [photoSelection, setPhotoSelection] = useState<PhotoSelection>(EMPTY_PHOTO_SELECTION);
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [ageMinEdited, setAgeMinEdited] = useState<string | null>(null);
  const [ageMaxEdited, setAgeMaxEdited] = useState<string | null>(null);
  // 东亚语言用户默认东亚文化背景，其余不限
  const [culturalStyle, setCulturalStyle] = useState<CulturalStyle>(
    locale === 'zh' || locale === 'ja' || locale === 'ko' ? 'east_asian' : 'no_preference'
  );
  const [stylePreference, setStylePreference] = useState<StylePreference | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 生日确定后，按「用户年龄 ±5、下限 21」推导伴侣年龄区间；手填值优先生效
  const defaultAgeRange = useMemo(() => {
    if (!birthDate) return null;
    const b = new Date(`${birthDate}T12:00:00`);
    if (Number.isNaN(b.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - b.getFullYear();
    const monthDiff = now.getMonth() - b.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < b.getDate())) age -= 1;
    if (age < 16) return null;
    const lo = Math.max(21, age - 5);
    return { min: String(lo), max: String(Math.max(lo, age + 5)) };
  }, [birthDate]);

  const ageMin = ageMinEdited ?? defaultAgeRange?.min ?? '';
  const ageMax = ageMaxEdited ?? defaultAgeRange?.max ?? '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!photoSelection.couple) {
      setError(t('home.errorNoPhoto'));
      return;
    }
    if (!birthDate) {
      setError(t('birthForm.selectDate'));
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('photo', photoSelection.couple);
      formData.append('birthDate', birthDate);
      if (birthTime) formData.append('birthTime', birthTime);
      formData.append('gender', gender);
      const min = Number.parseInt(ageMin, 10);
      const max = Number.parseInt(ageMax, 10);
      if (Number.isFinite(min)) formData.append('ageMin', String(min));
      if (Number.isFinite(max)) formData.append('ageMax', String(max));
      formData.append('culturalStyle', culturalStyle);
      if (stylePreference) formData.append('stylePreference', stylePreference);
      formData.append('locale', locale);

      const response = await fetch('/api/solo/analyze', {
        method: 'POST',
        body: formData,
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(response.status === 413 ? t('home.errorPhotoTooLarge') : t('home.errorServer'));
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || t('solo.result.error'));
      }

      const data = await response.json();
      router.push(`/solo/result/${data.sessionId}`);
    } catch (err) {
      console.error('单人提交失败:', err);
      setError(err instanceof Error ? err.message : t('solo.result.error'));
      setIsSubmitting(false);
    }
  };

  const cultureOptions: { key: CulturalStyle; label: string }[] = [
    { key: 'east_asian', label: t('solo.culturalEastAsian') },
    { key: 'european', label: t('solo.culturalEuropean') },
    { key: 'no_preference', label: t('solo.culturalAny') },
  ];

  const styleOptions: { key: StylePreference; label: string }[] = [
    { key: 'warm_gentle', label: t('solo.styleWarmGentle') },
    { key: 'mature_elegant', label: t('solo.styleMatureElegant') },
    { key: 'sunny_energetic', label: t('solo.styleSunnyEnergetic') },
    { key: 'intellectual', label: t('solo.styleIntellectual') },
    { key: 'surprise', label: t('solo.styleSurprise') },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="card-airbnb space-y-8 p-8 sm:p-10">
        {/* 照片（与情侣门同一个上传组件） */}
        <PhotoUpload
          single
          onChange={setPhotoSelection}
          error={error && !photoSelection.couple ? t('home.errorNoPhoto') : ''}
        />

        <div className="h-px bg-ink/5" aria-hidden />

        {/* 生日 + 时辰 */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="soloBirthDate" className="text-sm font-medium text-ink">
              {t('solo.birthDate')} <span className="text-gold">*</span>
            </label>
            <input
              id="soloBirthDate"
              type="date"
              max={new Date().toISOString().split('T')[0]}
              value={birthDate}
              onChange={(e) => {
                setBirthDate(e.target.value);
                // 生日变了，年龄区间重置为新推导值
                setAgeMinEdited(null);
                setAgeMaxEdited(null);
              }}
              className="input-airbnb w-full"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="soloBirthTime" className="text-sm font-medium text-ink">
              {t('solo.birthTime')}{' '}
              <span className="text-xs text-ink-soft">{t('birthForm.birthTimeHint')}</span>
            </label>
            <select
              id="soloBirthTime"
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value)}
              className="input-airbnb w-full"
            >
              {SHICHEN_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === '' ? t('birthForm.shichenUnknown') : opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="h-px bg-ink/5" aria-hidden />

        {/* 想看的性别 + 年龄区间 + 文化背景 + 风格偏好 */}
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-medium text-ink">{t('solo.partnerGender')}</p>
            <div className="flex gap-2">
              {([
                { key: 'male', label: t('solo.genderMale') },
                { key: 'female', label: t('solo.genderFemale') },
              ] as const).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setGender(opt.key)}
                  className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                    gender === opt.key
                      ? 'bg-ink text-[#f6ead0]'
                      : 'bg-ivory-deep text-ink-soft hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-ink">{t('solo.ageRangeLabel')}</p>
            <div className="flex items-center gap-2">
              <input
                id="soloAgeMin"
                type="number"
                inputMode="numeric"
                min={18}
                max={80}
                value={ageMin}
                onChange={(e) => setAgeMinEdited(e.target.value)}
                placeholder={t('solo.ageMin')}
                aria-label={t('solo.ageMin')}
                className="input-airbnb w-24 text-center"
              />
              <span className="text-ink-soft">—</span>
              <input
                id="soloAgeMax"
                type="number"
                inputMode="numeric"
                min={18}
                max={80}
                value={ageMax}
                onChange={(e) => setAgeMaxEdited(e.target.value)}
                placeholder={t('solo.ageMax')}
                aria-label={t('solo.ageMax')}
                className="input-airbnb w-24 text-center"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-ink">{t('solo.culturalLabel')}</p>
            <div className="flex flex-wrap gap-2">
              {cultureOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setCulturalStyle(opt.key)}
                  className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                    culturalStyle === opt.key
                      ? 'border-gold bg-gold/10 text-gold'
                      : 'border-ink/10 bg-white text-ink-soft hover:border-gold/40 hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-ink">{t('solo.styleLabel')}</p>
            <div className="flex flex-wrap gap-2">
              {styleOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setStylePreference(stylePreference === opt.key ? null : opt.key)}
                  className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                    stylePreference === opt.key
                      ? 'border-gold bg-gold/10 text-gold'
                      : 'border-ink/10 bg-white text-ink-soft hover:border-gold/40 hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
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
          className="inline-flex h-[56px] min-w-[240px] items-center justify-center gap-3 rounded-full
                   bg-ink px-9 text-base font-medium tracking-wide text-[#f6ead0]
                   shadow-[0_14px_40px_-12px_rgba(33,28,22,0.55)]
                   transition-colors duration-200 hover:bg-[#2c261e]
                   disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin text-gold-soft" />
              <span>{t('home.analyzing')}</span>
            </>
          ) : (
            <>
              <Camera className="h-5 w-5 text-gold-soft" />
              <span>{t('solo.submit')}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
