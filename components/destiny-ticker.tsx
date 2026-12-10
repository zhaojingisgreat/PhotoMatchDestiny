'use client';

/**
 * 双门页信任条：「已有 N 份命运档案被开启」。
 * 数字来自 /api/stats；未返回前显示占位骨架，避免闪 0。
 */

import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n/context';
import { HTML_LANG } from '@/lib/i18n/config';

export function DestinyTicker() {
  const { t, locale } = useI18n();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count?: number } | null) => {
        if (!cancelled && typeof data?.count === 'number') {
          setCount(data.count);
        }
      })
      .catch(() => {
        // 统计失败时静默，不影响双门入口
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const text =
    count === null
      ? null
      : t('home.dual.trustCount').replace(
          '{count}',
          count.toLocaleString(HTML_LANG[locale])
        );

  return (
    <div className="flex items-center justify-center gap-3 text-sm text-ink-soft">
      <span className="hidden h-px w-10 bg-gold/30 sm:block" aria-hidden />
      <span className="relative flex h-2 w-2" aria-hidden>
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/50" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
      </span>
      {text ? (
        <p className="font-medium text-ink transition-opacity duration-500">{text}</p>
      ) : (
        <span className="inline-block h-4 w-44 animate-pulse rounded bg-ink/10" />
      )}
      <span className="hidden h-px w-10 bg-gold/30 sm:block" aria-hidden />
    </div>
  );
}
