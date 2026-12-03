'use client';

import { ZodiacAnalysisResult } from '@/types/zodiac';
import { Badge } from '@/components/ui/badge';
import { Star, Sparkles, Check, AlertCircle } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { getSignName, getElementName, getModalityName, getDateRange, getTraits } from '@/lib/i18n/display/zodiac';
import { buildZodiacProse } from '@/lib/i18n/prose/zodiac';

interface ZodiacAnalysisCardProps {
  analysis: ZodiacAnalysisResult;
}

function SignCard({
  info,
  accent,
}: {
  info: ZodiacAnalysisResult['person1'];
  accent: string;
}) {
  const { locale } = useI18n();
  const signName = getSignName(info.sign, locale);

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-5">
      <div className="flex items-center gap-3">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl"
          style={{ background: `${accent}1a`, color: accent }}
        >
          {info.symbol}
        </div>
        <div>
          <div className="text-base font-semibold text-slate-900">{info.name || signName}</div>
          <div className="text-xs text-slate-500">
            {signName} · {getDateRange(info.sign, locale)}
          </div>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <Badge variant="outline" className="rounded-full border-slate-200 bg-white text-xs text-slate-600">
          {getElementName(info.element, locale)}
        </Badge>
        <Badge variant="outline" className="rounded-full border-slate-200 bg-white text-xs text-slate-600">
          {getModalityName(info.modality, locale)}
        </Badge>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {getTraits(info.sign, locale).map((trait, i) => (
          <span key={i} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-500">
            {trait}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ZodiacAnalysisCard({ analysis }: ZodiacAnalysisCardProps) {
  const { t, locale } = useI18n();
  const { person1, person2, compatibility } = analysis;
  const prose = buildZodiacProse(analysis, locale);

  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-white/70 p-6 backdrop-blur-xl shadow-[0_6px_30px_rgba(15,23,42,0.05)] sm:p-8">
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
          <Star className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-slate-900">{t('zodiacCard.title')}</h3>
          <p className="text-sm text-slate-500">{t('zodiacCard.subtitle')}</p>
        </div>
      </div>

      {/* Two signs */}
      <div className="grid gap-4 md:grid-cols-2">
        <SignCard info={person1} accent="#6366f1" />
        <SignCard info={person2} accent="#8b5cf6" />
      </div>

      {/* Compatibility block */}
      <div className="mt-5 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 to-violet-50/80 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            <span className="font-semibold text-slate-800">{t('zodiacCard.compatibility')}</span>
          </div>
          <span className="inline-flex items-center rounded-full bg-indigo-500 px-3.5 py-1 text-sm font-semibold text-white">
            {compatibility.score}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-white/80 p-3">
            <div className="mb-1 flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-400">
              <span>{t('zodiacCard.elementHarmony')}</span>
              <span className="text-indigo-500">{compatibility.elementScore}</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">{prose.element}</p>
          </div>
          <div className="rounded-xl bg-white/80 p-3">
            <div className="mb-1 flex items-center justify-between text-xs font-medium uppercase tracking-wide text-slate-400">
              <span>{t('zodiacCard.modalityBalance')}</span>
              <span className="text-indigo-500">{compatibility.modalityScore}</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">{prose.modality}</p>
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-white/80 p-3">
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">{t('zodiacCard.emotionalConnection')}</div>
          <p className="text-sm leading-relaxed text-slate-600">{prose.emotional}</p>
        </div>

        <div className="mt-3 rounded-xl border border-indigo-100 bg-white p-4">
          <p className="text-sm leading-relaxed text-slate-700">{prose.overall}</p>
        </div>

        {/* Strengths & challenges */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-emerald-50/70 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-sm font-medium text-emerald-700">
              <Check className="h-4 w-4" /> {t('zodiacCard.strengths')}
            </div>
            <ul className="space-y-1.5">
              {prose.strengths.map((s, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-600">
                  <span className="text-emerald-500">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-amber-50/70 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-sm font-medium text-amber-700">
              <AlertCircle className="h-4 w-4" /> {t('zodiacCard.watchFor')}
            </div>
            <ul className="space-y-1.5">
              {prose.challenges.map((c, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-600">
                  <span className="text-amber-500">•</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
