/**
 * 单人结果页布局 — 为分享链接生成动态社交元数据。
 *
 * 页面本身是客户端组件，无法导出 generateMetadata，
 * 由此服务端 layout 按 sessionId 从 KV 读取画像气质并注入 OG / Twitter 标签。
 */

import type { Metadata } from 'next';
import { getSoloResult } from '@/lib/kv-store';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}): Promise<Metadata> {
  const { sessionId } = await params;
  const result = await getSoloResult(sessionId).catch(() => null);

  const traits = result?.analysis.hero.vibeTraits.filter(Boolean).slice(0, 3) ?? [];
  const title = result
    ? `The one fate kept for me${traits.length ? ` — ${traits.join(' · ')}` : ''}`
    : 'Destiny Dossier — PhotoMatchDestiny';

  const description = result
    ? 'A portrait and nine signs of the soulmate fate kept for me. Discover yours in under a minute.'
    : 'Upload one photo and your birth date, and let AI sketch the one fate kept for you.';

  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default function SoloResultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
