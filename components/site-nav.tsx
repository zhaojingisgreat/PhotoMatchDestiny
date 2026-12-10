'use client';

/**
 * 全站顶部导航：Logo + 双门切换（我的正缘 / 我们合不合）+ 语言切换。
 * 双门现在是首页入口区的页内标签：点击滚动到入口区并切换对应表单。
 *
 * variant:
 * - overlay：透明浮在整屏 Hero 视频上（首页用）
 * - solid：象牙底吸顶
 *
 * active 高亮当前选中的门。
 */

import Link from 'next/link';
import Image from 'next/image';
import { useI18n } from '@/lib/i18n/context';
import { LanguageSwitcher } from '@/lib/i18n/components/language-switcher';
import { Analytics } from './analytics';

export interface SiteNavProps {
  variant?: 'overlay' | 'solid';
  active?: 'solo' | 'couple';
  onSelectDoor?: (door: 'solo' | 'couple') => void;
}

export function SiteNav({ variant = 'overlay', active, onSelectDoor }: SiteNavProps) {
  const { t } = useI18n();

  const isSolid = variant === 'solid';

  const selectDoor = (door: 'solo' | 'couple') => {
    Analytics.trackNavSwitch(door);
    onSelectDoor?.(door);
    document.getElementById('upload-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <header
      className={
        isSolid
          ? 'sticky top-0 z-30 border-b border-ink/5 bg-ivory/90 backdrop-blur-md'
          : 'absolute top-0 inset-x-0 z-30'
      }
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        {/* 品牌：Logo + 字标 */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <Image
            src="/logo.png"
            alt="PhotoMatchDestiny"
            width={48}
            height={48}
            priority
            className="h-9 w-9 sm:h-11 sm:w-11 object-contain drop-shadow-sm"
          />
          <span className="hidden sm:inline font-display text-base sm:text-lg font-semibold tracking-tight text-ink">
            PhotoMatchDestiny
          </span>
        </Link>

        {/* 双门切换 + 语言 */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          <nav className="flex items-center gap-1 sm:gap-2" aria-label="Primary">
            <NavButton
              label={t('nav.solo')}
              current={active === 'solo'}
              onClick={() => selectDoor('solo')}
            />
            <NavButton
              label={t('nav.couple')}
              current={active === 'couple'}
              onClick={() => selectDoor('couple')}
            />
          </nav>
          <span className="mx-0.5 h-5 w-px bg-ink/10 sm:mx-1" aria-hidden />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}

function NavButton({
  label,
  current,
  onClick,
}: {
  label: string;
  current: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={current ? 'true' : undefined}
      className={
        current
          ? 'rounded-full bg-gold/10 px-3 py-1.5 text-sm font-medium text-gold transition-colors sm:px-4 sm:py-2'
          : 'rounded-full px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink sm:px-4 sm:py-2'
      }
    >
      {label}
    </button>
  );
}
