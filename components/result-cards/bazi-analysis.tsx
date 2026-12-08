'use client';

import { Badge } from '@/components/ui/badge';
import { BaziAnalysisResult, WuXing } from '@/types/bazi';
import { Calendar, Sparkles, Moon, Lightbulb } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { getShengXiaoName } from '@/lib/i18n/display/shengxiao';
import { getWuXingName } from '@/lib/i18n/display/wuxing';
import { buildBaziProse } from '@/lib/i18n/prose/bazi';

interface BaziAnalysisCardProps {
  analysis: BaziAnalysisResult;
}

function PersonBazi({
  person,
  label,
  accent,
}: {
  person: BaziAnalysisResult['person1'];
  label: string;
  accent: string;
}) {
  const { t, locale } = useI18n();
  const shengXiaoName = getShengXiaoName(person.shengXiao, locale);

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white/60 p-5">
      <div className="mb-3 flex items-center gap-2">
        <Calendar className="h-4 w-4" style={{ color: accent }} />
        <span className="text-sm font-semibold text-slate-800">
          {label} · {shengXiaoName}
        </span>
      </div>

      <div className="space-y-2 text-sm">
        <Row label={t('baziCard.chineseZodiac')} value={shengXiaoName} />
        <Row label={t('baziCard.yearPillar')} value={`${person.siZhu.year.gan}${person.siZhu.year.zhi}`} />
        <Row label={t('baziCard.monthPillar')} value={`${person.siZhu.month.gan}${person.siZhu.month.zhi}`} />
        <Row label={t('baziCard.dayPillar')} value={`${person.siZhu.day.gan}${person.siZhu.day.zhi}`} />
        <Row label={t('baziCard.hourPillar')} value={`${person.siZhu.hour.gan}${person.siZhu.hour.zhi}`} />
        <div className="flex items-center justify-between border-t border-slate-100 pt-2">
          <span className="text-slate-500">{t('baziCard.coreElement')}</span>
          <Badge variant="outline" className="rounded-full border-slate-200 bg-white text-xs text-slate-600">
            {getWuXingName(person.dayGanWuXing, locale)}
          </Badge>
        </div>
      </div>

      <div className="mt-3 border-t border-slate-100 pt-3">
        <div className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">{t('baziCard.fiveElements')}</div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(person.wuXing).map(([wx, count]) => (
            <div key={wx} className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
              <span>{getWuXingName(wx as WuXing, locale)}</span>
              <span className="font-semibold" style={{ color: accent }}>{count as number}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-800">{value}</span>
    </div>
  );
}

export function BaziAnalysisCard({ analysis }: BaziAnalysisCardProps) {
  const { t, locale } = useI18n();
  const { person1, person2, compatibility } = analysis;
  const prose = buildBaziProse(analysis, locale);

  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-white/70 p-6 backdrop-blur-xl shadow-[0_6px_30px_rgba(15,23,42,0.05)] sm:p-8">
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white">
          <Moon className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-slate-900">{t('baziCard.title')}</h3>
          <p className="text-sm text-slate-500">{t('baziCard.subtitle')}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <PersonBazi person={person1} label={t('common.person1')} accent="#f43f5e" />
        <PersonBazi person={person2} label={t('common.person2')} accent="#8b5cf6" />
      </div>

      {/* Compatibility */}
      <div className="mt-5 rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50/80 to-orange-50/80 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-500" />
            <span className="font-semibold text-slate-800">{t('baziCard.compatibility')}</span>
          </div>
          <span className="inline-flex items-center rounded-full bg-amber-500 px-3.5 py-1 text-sm font-semibold text-white">
            {compatibility.score}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <MiniScore label={t('baziCard.zodiacMatch')} value={compatibility.shengXiaoScore} />
          <MiniScore label={t('baziCard.fiveElementsMatch')} value={compatibility.wuXingScore} />
          <MiniScore label={t('baziCard.pillarHarmony')} value={compatibility.ganZhiScore} />
        </div>

        <div className="mt-3 space-y-3">
          <Detail label={t('baziCard.zodiacAnalysis')} value={prose.shengXiao} />
          <Detail label={t('baziCard.fiveElementsAnalysis')} value={prose.wuXing} />
          <Detail label={t('baziCard.pillarAnalysis')} value={prose.ganZhi} />
          <div className="rounded-xl border border-amber-100 bg-white p-4">
            <div className="mb-1 text-xs font-medium uppercase tracking-wide text-amber-600">{t('baziCard.overall')}</div>
            <p className="text-sm leading-relaxed text-slate-700">{prose.overall}</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border-l-2 border-amber-400 bg-white p-4">
          <div className="mb-2 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            <span className="text-sm font-medium text-slate-800">{t('baziCard.guidance')}</span>
          </div>
          <ul className="space-y-1.5">
            {prose.suggestions.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-600">
                <span className="text-amber-500">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function MiniScore({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-white/80 p-3">
      <span className="text-sm text-slate-600">{label}</span>
      <span className="text-sm font-semibold text-amber-600">{value}</span>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/80 p-3">
      <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">{label}</div>
      <p className="text-sm leading-relaxed text-slate-600">{value}</p>
    </div>
  );
}
