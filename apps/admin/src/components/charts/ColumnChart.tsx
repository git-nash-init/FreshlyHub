'use client';

import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { AXIS_TEXT, ChartTooltip, useElementWidth } from './frame';
import { columnPath, labelStep, nextIndex, niceScale } from './scale';

export interface ColumnDatum {
  label: string;
  title?: string;
  /** Null draws nothing, e.g. an hour that has not happened yet. */
  value: number | null;
}

/** Single-series column chart. Each column is its own hover and keyboard target. */
export function ColumnChart({ bars, seriesName, label, format, axisFormat = format, height = 200 }: { bars: ColumnDatum[]; seriesName: string; label: string; format: (value: number) => string; axisFormat?: (value: number) => string; height?: number }) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);

  const valid = bars.flatMap((b, i) => (b.value === null ? [] : [i]));
  if (valid.length === 0) {
    return (
      <div className="flex items-center justify-center text-body-sm text-muted" style={{ height }}>
        No figures for this period yet.
      </div>
    );
  }
  const first = valid[0];
  const last = valid[valid.length - 1];
  const peak = Math.max(...valid.map((i) => bars[i].value as number));
  const peakIndex = valid.find((i) => bars[i].value === peak) ?? first;
  const scale = niceScale(0, peak);
  const m = { l: 44, r: 8, t: 20, b: 26 };
  const n = bars.length;
  const pw = Math.max(0, width - m.l - m.r);
  const ph = height - m.t - m.b;
  const band = n > 0 ? pw / n : 0;
  const bw = Math.max(2, Math.min(24, band - 2));
  const cx = (i: number) => m.l + band * i + band / 2;
  const y = (v: number) => m.t + ph - (v / scale.max) * ph;
  const step = labelStep(n, pw, 44);

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const i = band > 0 ? Math.floor((px - m.l) / band) : -1;
    setActive(i >= 0 && i < n && bars[i].value !== null ? i : null);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = nextIndex(e.key, active, first, last);
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
  };

  const shown = active !== null && bars[active]?.value !== null ? active : null;
  const shownValue = shown !== null ? (bars[shown].value as number) : null;
  const heading = shown !== null ? (bars[shown].title ?? bars[shown].label) : '';

  return (
    <div
      ref={ref}
      role="group"
      tabIndex={0}
      aria-label={`${label}. Use the left and right arrow keys to read each value.`}
      className="relative rounded-xs"
      style={{ height, touchAction: 'pan-y' }}
      onPointerMove={onPointer}
      onPointerDown={onPointer}
      onPointerLeave={() => setActive(null)}
      onFocus={() => {
        if (active === null) setActive(last);
      }}
      onBlur={() => setActive(null)}
      onKeyDown={onKeyDown}
    >
      {width > 0 ? (
        <svg width={width} height={height} className="block" aria-hidden="true">
          {scale.ticks.map((t) => (
            <g key={t}>
              <line x1={m.l} x2={width - m.r} y1={y(t)} y2={y(t)} stroke={t === 0 ? 'var(--fh-hairline)' : 'var(--fh-hairline-soft)'} strokeWidth={1} />
              <text x={m.l - 8} y={y(t)} dy="0.32em" textAnchor="end" style={AXIS_TEXT}>
                {axisFormat(t)}
              </text>
            </g>
          ))}
          {bars.map((b, i) => (
            <g key={i}>
              {b.value !== null && b.value > 0 ? <path d={columnPath(cx(i) - bw / 2, y(b.value), bw, y(0) - y(b.value))} fill={shown === i ? 'var(--chart-series-strong)' : 'var(--chart-series)'} /> : null}
              {i % step === 0 ? (
                <text x={cx(i)} y={height - 8} textAnchor="middle" style={AXIS_TEXT}>
                  {b.label}
                </text>
              ) : null}
            </g>
          ))}
          <text x={cx(peakIndex)} y={y(peak) - 6} textAnchor={cx(peakIndex) < m.l + 24 ? 'start' : cx(peakIndex) > width - 32 ? 'end' : 'middle'} style={{ ...AXIS_TEXT, fill: 'var(--fh-ink)', fontWeight: 600 }}>
            {format(peak)}
          </text>
        </svg>
      ) : null}
      {shown !== null && shownValue !== null ? <ChartTooltip x={cx(shown)} y={Math.max(0, y(shownValue) - 8)} bounds={width} title={heading} rows={[{ name: seriesName, value: format(shownValue), keyed: true }]} /> : null}
      <span className="sr-only" aria-live="polite">
        {shown !== null && shownValue !== null ? `${heading}: ${seriesName} ${format(shownValue)}` : ''}
      </span>
    </div>
  );
}
