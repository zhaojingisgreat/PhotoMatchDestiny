'use client';

/**
 * 首页双门卡片：整卡可点，作为页内切换标签。
 * 选中态金框高亮并上浮；点击后在同一入口区下方展开对应表单。
 */

import { ArrowRight } from 'lucide-react';
import { DoorVisual } from './door-visual';
import { Analytics } from './analytics';

export interface DoorCardProps {
  numeral: 'Ⅰ' | 'Ⅱ';
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  door: 'solo' | 'couple';
  variant: 'portrait' | 'couple';
  imageAlt: string;
  selected: boolean;
  onSelect: () => void;
}

export function DoorCard({
  numeral,
  eyebrow,
  title,
  description,
  cta,
  door,
  variant,
  imageAlt,
  selected,
  onSelect,
}: DoorCardProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => {
        Analytics.trackDoorClick(door);
        onSelect();
      }}
      className={`group relative flex w-full flex-col overflow-hidden rounded-2xl text-left backdrop-blur-md transition-all duration-300 sm:flex-row ${
        selected
          ? 'bg-white shadow-[0_18px_50px_-18px_rgba(176,138,70,0.55)] ring-2 ring-gold -translate-y-0.5'
          : 'bg-white/85 ring-1 ring-gold/15 hover:-translate-y-0.5 hover:shadow-lg hover:ring-gold/40'
      }`}
    >
      {selected && (
        <span className="absolute left-5 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gold text-sm font-semibold text-white shadow-md sm:left-6">
          ✓
        </span>
      )}

      {/* 文字在左 */}
      <div className="flex flex-1 flex-col justify-center gap-1.5 p-5 sm:p-6">
        <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.3em] text-gold">
          <span className="font-display text-base normal-case tracking-normal">{numeral}</span>
          <span>{eyebrow}</span>
        </p>
        <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">{title}</h3>
        <p className="text-sm leading-relaxed text-ink-soft">{description}</p>
        <span
          className={`mt-1 inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
            selected ? 'text-ink' : 'text-gold'
          }`}
        >
          {cta}
          <ArrowRight
            className={`h-4 w-4 transition-transform ${
              selected ? 'translate-x-1' : 'group-hover:translate-x-1'
            }`}
          />
        </span>
      </div>

      {/* 图片在右：高 382px、宽高比 3:4（宽约 287px），手机端限高裁切 */}
      <div className="relative h-[300px] w-full overflow-hidden sm:h-[382px] sm:w-auto sm:aspect-[3/4] sm:shrink-0">
        <DoorVisual variant={variant} imageAlt={imageAlt} />
      </div>
    </button>
  );
}
