'use client';

/**
 * 分享解锁面板（信任制）：点击 → POST /api/solo/unlock → 回调刷新结果。
 * 本版无支付；后续支付成功写 unlock.shared 即可复用同一视图。
 */

import { useState } from 'react';
import { Lock, Loader2, Share2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';

interface Props {
  sessionId: string;
  onUnlocked: () => void;
}

export function UnlockGate({ sessionId, onUnlocked }: Props) {
  const { t } = useI18n();
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [error, setError] = useState('');

  const handleUnlock = async () => {
    setError('');
    setIsUnlocking(true);
    try {
      const res = await fetch('/api/solo/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || t('solo.result.error'));
      }
      onUnlocked();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('solo.result.error'));
      setIsUnlocking(false);
    }
  };

  return (
    <div className="rounded-3xl border border-gold/25 bg-gradient-to-b from-white to-ivory p-8 text-center shadow-[0_20px_60px_-40px_rgba(33,28,22,0.4)] sm:p-10">
      <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-gold/10">
        <Lock className="h-5 w-5 text-gold" />
      </div>
      <h2 className="font-[var(--font-display)] text-2xl text-ink">{t('solo.result.unlockTitle')}</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
        {t('solo.result.unlockDesc')}
      </p>
      {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}
      <button
        type="button"
        onClick={handleUnlock}
        disabled={isUnlocking}
        className="mt-6 inline-flex items-center justify-center gap-2.5 rounded-full bg-ink px-8 py-3.5 text-sm font-medium tracking-wide text-[#f6ead0] shadow-[0_14px_40px_-12px_rgba(33,28,22,0.55)] transition-colors hover:bg-[#2c261e] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isUnlocking ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-gold-soft" />
            {t('solo.result.unlocking')}
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4 text-gold-soft" />
            {t('solo.result.unlockCta')}
          </>
        )}
      </button>
    </div>
  );
}
