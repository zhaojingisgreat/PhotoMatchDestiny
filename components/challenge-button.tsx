'use client';

/**
 * 结果页挑战 CTA：分数卡正下方的醒目一键 X 挑战按钮。
 *
 * 复用 share-intent 的分档钩子文案 + twitter intent 构造，
 * 点击即打开预填好分数钩子、链接与 hashtags 的 X 推文。
 */

import { Flame } from 'lucide-react';
import { Analytics } from './analytics';
import { useI18n } from '@/lib/i18n/context';
import {
  getShareHook,
  buildTwitterIntent,
  DEFAULT_APP_URL,
} from '@/lib/share-intent';

interface ChallengeButtonProps {
  score: number;
  sessionId: string;
}

export function ChallengeButton({ score, sessionId }: ChallengeButtonProps) {
  const { t, messages } = useI18n();

  const handleChallenge = () => {
    Analytics.trackShare('challenge');
    const shareUrl = `${process.env.NEXT_PUBLIC_APP_URL || DEFAULT_APP_URL}/result/${sessionId}`;
    const text = getShareHook(messages.share.hooks, score);
    window.open(buildTwitterIntent(text, shareUrl), '_blank');
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleChallenge}
        className="group relative inline-flex w-full items-center justify-center gap-3 rounded-full
                   bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600
                   px-8 py-4 text-lg font-semibold text-white
                   shadow-xl shadow-pink-500/40
                   transition-all duration-300
                   hover:scale-[1.02] hover:shadow-pink-500/60
                   sm:w-auto sm:px-12"
      >
        <span className="text-xl font-bold">𝕏</span>
        <span>{t('challenge.cta')}</span>
        <Flame className="h-5 w-5 transition-transform group-hover:rotate-12" />
      </button>
      <p className="text-sm text-slate-500">{t('challenge.subtitle')}</p>
    </div>
  );
}
