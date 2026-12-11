'use client';

/**
 * 九宫格：3×3 卡片。
 * - ① ② 免费展示正文。
 * - ③–⑨ 锁态：标题 + teaser + 锁标识；点击触发分享解锁。
 * 服务端已对锁定格清空 body/quote，这里仅按 free 决定渲染。
 */

import { Lock } from 'lucide-react';
import type { SoloBasisKey, SoloCell } from '@/types/solo';
import { useI18n } from '@/lib/i18n/context';

interface Props {
  cells: SoloCell[];
  shared: boolean;
  onRequestUnlock: () => void;
}

function BasisChips({ basis }: { basis: SoloBasisKey[] }) {
  const { t } = useI18n();
  return (
    <div className="mt-4 flex flex-wrap gap-1.5">
      {basis.map((b) => (
        <span
          key={b}
          className="rounded-full bg-ivory-deep px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-soft"
        >
          {t(`solo.result.basis.${b}`)}
        </span>
      ))}
    </div>
  );
}

function Cell({ cell, shared, onRequestUnlock }: { cell: SoloCell } & Omit<Props, 'cells'>) {
  const { t } = useI18n();
  const unlocked = shared || cell.free;

  return (
    <div className="flex min-h-[170px] flex-col rounded-2xl border border-ink/10 bg-white p-5 shadow-[0_2px_14px_-8px_rgba(33,28,22,0.25)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="font-[var(--font-display)] text-lg text-gold">{cell.roman}</span>
          <h3 className="mt-0.5 text-[15px] font-semibold leading-snug text-ink">{cell.title}</h3>
        </div>
        {cell.free ? (
          <span className="flex-shrink-0 rounded-full bg-gold/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold">
            {t('solo.result.badgeFree')}
          </span>
        ) : unlocked ? null : (
          <Lock className="h-4 w-4 flex-shrink-0 text-ink-soft/50" />
        )}
      </div>

      <div className="mt-3 flex-1">
        {unlocked ? (
          <>
            <p className="text-[13.5px] leading-relaxed text-ink/85">{cell.body}</p>
            {cell.quote && (
              <p className="mt-3 border-l-2 border-gold/40 pl-3 text-[13px] italic leading-relaxed text-ink-soft">
                {cell.quote}
              </p>
            )}
            <BasisChips basis={cell.basis} />
          </>
        ) : (
          <p className="text-[13.5px] leading-relaxed text-ink-soft/80">{cell.teaser}…</p>
        )}
      </div>

      {!unlocked && (
        <button
          type="button"
          onClick={onRequestUnlock}
          className="mt-4 inline-flex items-center gap-1.5 self-start text-xs font-medium text-gold transition-opacity hover:opacity-80"
        >
          <Lock className="h-3.5 w-3.5" />
          {t('solo.result.lockedHint')}
        </button>
      )}
    </div>
  );
}

export function CellsGrid({ cells, shared, onRequestUnlock }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cells.map((cell) => (
        <Cell
          key={cell.key}
          cell={cell}
          shared={shared}
          onRequestUnlock={onRequestUnlock}
        />
      ))}
    </div>
  );
}
