'use client';

/**
 * 九宫格：3×3 卡片。
 * 一期全部格子直接展示正文 + 金句 + 依据（无锁态）。
 */

import type { SoloBasisKey, SoloCell } from '@/types/solo';
import { useI18n } from '@/lib/i18n/context';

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

function Cell({ cell }: { cell: SoloCell }) {
  return (
    <div className="flex min-h-[170px] flex-col rounded-2xl border border-ink/10 bg-white p-5 shadow-[0_2px_14px_-8px_rgba(33,28,22,0.25)]">
      <div>
        <span className="font-[var(--font-display)] text-lg text-gold">{cell.roman}</span>
        <h3 className="mt-0.5 text-[15px] font-semibold leading-snug text-ink">{cell.title}</h3>
      </div>

      <div className="mt-3 flex-1">
        <p className="text-[13.5px] leading-relaxed text-ink/85">{cell.body}</p>
        {cell.quote && (
          <p className="mt-3 border-l-2 border-gold/40 pl-3 text-[13px] italic leading-relaxed text-ink-soft">
            {cell.quote}
          </p>
        )}
        <BasisChips basis={cell.basis} />
      </div>
    </div>
  );
}

export function CellsGrid({ cells }: { cells: SoloCell[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cells.map((cell) => (
        <Cell key={cell.key} cell={cell} />
      ))}
    </div>
  );
}
