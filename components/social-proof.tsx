'use client';

/**
 * 社会证明信任条：星级 + 堆叠头像 + 「已有 N 对情侣测试」。
 *
 * 数字来自 /api/stats（基数 + KV 真实计数）。首次 client render 与 SSR
 * 一致，count 为 null 时显示占位骨架，fetch 成功后再淡入真实数字，
 * 避免闪 0 和 hydration 不匹配。
 */

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { HTML_LANG } from '@/lib/i18n/config';

export function SocialProof() {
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
        // 统计失败时保持占位，不影响首页其他功能
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const countText =
    count === null
      ? null
      : t('home.socialProof.count').replace(
          '{count}',
          count.toLocaleString(HTML_LANG[locale])
        );

  return (
    <div className="flex flex-col items-center gap-2 pt-2 lg:items-start">
      <div className="flex items-center gap-3">
        {/* 5 颗填充星 */}
        <div className="flex items-center gap-0.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} className="h-4 w-4 text-amber-400" fill="currentColor" />
          ))}
        </div>

        {/* 堆叠头像圆点（纯 CSS，模拟情侣头像） */}
        <div className="flex -space-x-2">
          {['bg-pink-300', 'bg-rose-300', 'bg-orange-300', 'bg-purple-300'].map(
            (color, i) => (
              <span
                key={i}
                className={`inline-block h-6 w-6 rounded-full ring-2 ring-white ${color}`}
              />
            )
          )}
        </div>
      </div>

      {/* 计数文案 / 占位骨架 */}
      {countText ? (
        <p className="text-sm font-medium text-gray-700 transition-opacity duration-500">
          {countText}
        </p>
      ) : (
        <span className="inline-block h-4 w-44 animate-pulse rounded bg-gray-200" />
      )}

      <p className="text-xs text-gray-500">{t('home.socialProof.trust')}</p>
    </div>
  );
}
