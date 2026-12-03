'use client';

import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { RatingKey } from '@/types/analysis';
import { useI18n } from '@/lib/i18n/context';
import { getRatingName } from '@/lib/i18n/display/rating';

interface OverallScoreProps {
  score: number;
  rating: RatingKey;
}

export function OverallScore({ score, rating }: OverallScoreProps) {
  const { t, locale } = useI18n();
  // Accent color based on score
  const getAccent = (score: number) => {
    if (score >= 90) return { ring: '#f43f5e', soft: 'rgba(244,63,94,0.12)', text: '#e11d48' };
    if (score >= 80) return { ring: '#ec4899', soft: 'rgba(236,72,153,0.12)', text: '#db2777' };
    if (score >= 70) return { ring: '#a855f7', soft: 'rgba(168,85,247,0.12)', text: '#9333ea' };
    if (score >= 60) return { ring: '#6366f1', soft: 'rgba(99,102,241,0.12)', text: '#4f46e5' };
    return { ring: '#64748b', soft: 'rgba(100,116,139,0.12)', text: '#475569' };
  };

  const accent = getAccent(score);
  const circumference = 2 * Math.PI * 86;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-white/70 backdrop-blur-xl shadow-[0_8px_40px_rgba(15,23,42,0.06)]">
      {/* Soft ambient glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: accent.soft }}
      />

      <div className="relative flex flex-col items-center gap-6 px-6 py-12 sm:flex-row sm:justify-center sm:gap-14 sm:py-14">
        {/* Circular score gauge */}
        <div className="relative h-52 w-52 flex-shrink-0">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r="86"
              fill="none"
              stroke="#eef2f7"
              strokeWidth="14"
            />
            <motion.circle
              cx="100"
              cy="100"
              r="86"
              fill="none"
              stroke={accent.ring}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.6, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', duration: 1, delay: 0.2 }}
              className="text-6xl font-bold tracking-tight text-slate-900"
            >
              {score}
            </motion.div>
            <div className="mt-1 text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
              {t('common.outOf100')}
            </div>
          </div>
        </div>

        {/* Label & rating */}
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
            <Heart className="h-3.5 w-3.5" style={{ color: accent.ring }} />
            {t('overall.badge')}
          </div>
          <h2 className="max-w-xs text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl">
            {t('overall.headline')}
          </h2>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-2 inline-flex items-center rounded-full px-5 py-2 text-lg font-semibold"
            style={{ background: accent.soft, color: accent.text }}
          >
            {getRatingName(rating, locale)}
          </motion.div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
            {t('overall.blurb')}
          </p>
        </div>
      </div>
    </div>
  );
}
