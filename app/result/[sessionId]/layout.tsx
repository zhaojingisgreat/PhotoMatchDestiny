/**
 * 结果页布局 — 负责为分享链接生成动态社交元数据（标题、描述、Twitter 卡片）。
 *
 * 结果页本身是客户端组件，无法导出 generateMetadata，
 * 因此由此服务端 layout 按 sessionId 从 KV 读取分数并注入 OG / Twitter 标签。
 * opengraph-image.tsx 会自动提供 og:image，此处补全文案与卡片类型。
 */

import type { Metadata } from 'next';
import { getResult } from '@/lib/kv-store';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}): Promise<Metadata> {
  const { sessionId } = await params;
  const result = await getResult(sessionId).catch(() => null);

  const title = result
    ? `We scored ${result.overallScore}/100 — ${result.rating} 💕`
    : 'Couple Compatibility Score — PhotoMatchDestiny';

  const description = result
    ? `Our AI + BaZi + Astrology compatibility score is ${result.overallScore}/100. What's yours? Find out in seconds.`
    : 'Upload a couple photo and get an AI + BaZi + Astrology compatibility score. Find out if you two are meant to be.';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default function ResultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
