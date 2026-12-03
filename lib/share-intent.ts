/**
 * 分享文案与 Twitter/X intent 构造（纯函数，客户端共用）。
 *
 * share-button.tsx 与 challenge-button.tsx 共用这里的逻辑，
 * 避免分档钩子与 intent URL 构造在两处重复。
 */

import type { Messages } from '@/lib/i18n/t';

export type ShareHooks = Messages['share']['hooks'];

// X 专属标签（twitter intent 的 hashtags 参数，逗号分隔、不带 #）
export const TWITTER_HASHTAGS =
  'CoupleGoals,Compatibility,BaZi,Astrology,PhotoMatchDestiny';

// 默认站点地址（未配置 NEXT_PUBLIC_APP_URL 时的回退）
export const DEFAULT_APP_URL = 'https://photomatchdestiny.com';

/**
 * 按分数分档的情绪钩子：高分炫耀、中分认同、低分自嘲 —— 都更易引发转发。
 * `{score}` 占位替换为实际分数。
 */
export function getShareHook(hooks: ShareHooks, score: number): string {
  const template =
    score >= 90 ? hooks.tier90 :
    score >= 80 ? hooks.tier80 :
    score >= 70 ? hooks.tier70 :
    score >= 60 ? hooks.tier60 :
    hooks.tierLow;
  return template.replace('{score}', String(score));
}

/**
 * 构造 X (Twitter) intent URL。
 */
export function buildTwitterIntent(
  text: string,
  url: string,
  hashtags: string = TWITTER_HASHTAGS
): string {
  const encodedText = encodeURIComponent(text);
  const encodedUrl = encodeURIComponent(url);
  return `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}&hashtags=${encodeURIComponent(hashtags)}`;
}
