'use client';

import { cn } from '@freshlyhub/ui-web';
import { useState, type KeyboardEvent } from 'react';
import { nextIndex } from './scale';

export interface RankedRow {
  name: string;
  value: number;
  /** The one number printed at the end of the bar, e.g. "24%". */
  display: string;
  /** Second figure, shown on hover and focus only, e.g. the rupee amount. */
  detail?: string;
}

/** Horizontal bars on one baseline, largest first. Used for part-to-whole instead of a pie. */
export function RankedBars({ rows, label, emptyText = 'No figures for this period yet.' }: { rows: RankedRow[]; label: string; emptyText?: string }) {
  const [active, setActive] = useState<number | null>(null);
  if (rows.length === 0) return <p className="py-8 text-center text-body-sm text-muted">{emptyText}</p>;
  const max = Math.max(...rows.map((r) => r.value), 0) || 1;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = nextIndex(e.key, active, 0, rows.length - 1, true);
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
  };
  const shown = active !== null ? rows[active] : undefined;

  return (
    <div
      role="group"
      tabIndex={0}
      aria-label={`${label}. Use the up and down arrow keys to read each row.`}
      className="rounded-xs"
      onKeyDown={onKeyDown}
      onFocus={() => {
        if (active === null) setActive(0);
      }}
      onBlur={() => setActive(null)}
      onPointerLeave={() => setActive(null)}
    >
      <ul>
        {rows.map((row, i) => (
          <li key={row.name} onPointerEnter={() => setActive(i)} className={cn('relative grid grid-cols-[minmax(0,6.5rem)_1fr_3.5rem] items-center gap-3 rounded-xs px-1.5 py-[7px] sm:grid-cols-[minmax(0,10.5rem)_1fr_4rem]', active === i && 'bg-surface-soft')}>
            <span className="truncate text-body-sm text-body">{row.name}</span>
            <span className="block h-2.5">
              <span className="block h-full rounded-r-[4px]" style={{ width: `${Math.max(1, (row.value / max) * 100)}%`, background: active === i ? 'var(--chart-series-strong)' : 'var(--chart-series)' }} />
            </span>
            <span className="tabular text-right text-title-sm text-ink">{row.display}</span>
            {active === i && row.detail ? (
              <span role="presentation" className="pointer-events-none absolute right-1.5 top-full z-10 -mt-1 whitespace-nowrap rounded-sm border border-hairline bg-surface-card px-3 py-1.5 text-caption-sm text-muted shadow-float">
                <span className="tabular block text-title-sm text-ink">{row.detail}</span>
                <span className="block">{row.name}</span>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      <span className="sr-only" aria-live="polite">
        {shown ? `${shown.name}: ${shown.display}${shown.detail ? `, ${shown.detail}` : ''}` : ''}
      </span>
    </div>
  );
}
