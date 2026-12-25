'use client';

import { IconButton, cn } from '@freshlyhub/ui-web';
import { ChartLine, Table } from '@phosphor-icons/react';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}
const readDark = () => document.documentElement.getAttribute('data-theme') === 'dark';

/**
 * Chart colours as CSS variables. Marks use the brand green; on the dark canvas they take the
 * slightly deeper step so a large area of bars does not glare, and the hover step swaps with it.
 */
export function useChartVars(): CSSProperties {
  const dark = useSyncExternalStore(subscribeTheme, readDark, () => false);
  return {
    '--chart-series': dark ? 'var(--fh-primary-active)' : 'var(--fh-primary)',
    '--chart-series-strong': dark ? 'var(--fh-primary)' : 'var(--fh-primary-active)',
  } as CSSProperties;
}

/** Width of an element, kept current as the layout changes. 0 until first measured. */
export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => setWidth(Math.round(entries[0]?.contentRect.width ?? 0)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

export interface ChartTableData {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}

/**
 * Wraps one chart: a visible label, a summary for screen readers, and a switch to read the
 * same figures as a table. Every chart in the console sits inside one.
 */
export function ChartFigure({ label, summary, table, children, className }: { label: string; summary: string; table: ChartTableData; children: ReactNode; className?: string }) {
  const [asTable, setAsTable] = useState(false);
  const vars = useChartVars();
  return (
    <figure className={cn('m-0 min-w-0', className)} style={vars}>
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="text-caption text-muted">{label}</p>
        <IconButton size="sm" label={asTable ? 'Show the chart' : 'Show the figures as a table'} aria-pressed={asTable} onClick={() => setAsTable((v) => !v)}>
          {asTable ? <ChartLine className="size-4" /> : <Table className="size-4" />}
        </IconButton>
      </div>
      <figcaption className="sr-only">{summary}</figcaption>
      {asTable ? (
        <div className="max-h-72 overflow-auto rounded-sm border border-hairline">
          <table className="w-full border-collapse text-left text-caption">
            <caption className="sr-only">{table.caption}</caption>
            <thead>
              <tr className="border-b border-hairline text-muted">
                {table.columns.map((c, i) => (
                  <th key={c} scope="col" className={cn('sticky top-0 bg-canvas px-3 py-2 font-medium', i > 0 && 'text-right')}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, r) => (
                <tr key={r} className="border-b border-hairline-soft last:border-0">
                  {row.map((cell, i) => (
                    <td key={i} className={cn('px-3 py-1.5 text-body', i > 0 && 'tabular text-right')}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </figure>
  );
}

/** Floating readout beside the hovered or focused mark. The value leads, the name follows. */
export function ChartTooltip({ x, y, bounds, title, rows }: { x: number; y: number; bounds: number; title: string; rows: { name: string; value: string; keyed?: boolean }[] }) {
  const flip = x > bounds / 2;
  return (
    <div role="presentation" className="pointer-events-none absolute z-10 whitespace-nowrap rounded-sm border border-hairline bg-surface-card px-3 py-2 shadow-float" style={{ left: x, top: y, transform: `translateX(${flip ? 'calc(-100% - 12px)' : '12px'})` }}>
      <p className="text-caption-sm text-muted">{title}</p>
      {rows.map((row) => (
        <p key={row.name} className="mt-1 flex items-center gap-2 text-caption-sm text-muted">
          {row.keyed ? <span className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: 'var(--chart-series)' }} /> : <span className="w-3 shrink-0" />}
          <span className="tabular text-title-sm text-ink">{row.value}</span>
          <span>{row.name}</span>
        </p>
      ))}
    </div>
  );
}

export const AXIS_TEXT: CSSProperties = { fontSize: 11, fill: 'var(--fh-muted)', fontVariantNumeric: 'tabular-nums' };
