'use client';

import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { AXIS_TEXT, ChartTooltip, useElementWidth } from './frame';
import { labelStep, nextIndex, niceScale } from './scale';

export interface LinePoint {
  /** Short text for the x axis, e.g. "12 Dec" or "9 am". */
  label: string;
  /** Longer text for the tooltip heading. Falls back to the label. */
  title?: string;
  /** Null leaves a gap, e.g. hours of today that have not happened yet. */
  value: number | null;
}

export interface LineChartProps {
  points: LinePoint[];
  /** What the line measures, e.g. "Revenue". */
  seriesName: string;
  /** Accessible name for the chart. */
  label: string;
  format: (value: number) => string;
  axisFormat?: (value: number) => string;
  height?: number;
  /** Soft fill under the line. Only meaningful with a zero baseline. */
  area?: boolean;
  zeroBased?: boolean;
  showXAxis?: boolean;
  /** A target or limit drawn as a dashed rule across the plot. */
  reference?: { value: number; label: string };
  /** Pass both to keep the crosshair in step with another chart on the same x axis. */
  activeIndex?: number | null;
  onActiveIndexChange?: (index: number | null) => void;
  /** Extra tooltip rows, e.g. the value from the chart this one is paired with. */
  extraRows?: (index: number) => { name: string; value: string }[];
}

/** Single-series line chart with a crosshair that snaps to the nearest point. */
export function LineChart({ points, seriesName, label, format, axisFormat = format, height = 180, area = false, zeroBased = true, showXAxis = true, reference, activeIndex, onActiveIndexChange, extraRows }: LineChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [inner, setInner] = useState<number | null>(null);
  const [engaged, setEngaged] = useState(false);

  const valid = points.flatMap((p, i) => (p.value === null ? [] : [i]));
  if (valid.length === 0) {
    return (
      <div className="flex items-center justify-center text-body-sm text-muted" style={{ height }}>
        No figures for this period yet.
      </div>
    );
  }
  const first = valid[0];
  const last = valid[valid.length - 1];
  const values = valid.map((i) => points[i].value as number);
  const active = activeIndex !== undefined ? activeIndex : inner;
  const setActive = (index: number | null) => {
    setInner(index);
    onActiveIndexChange?.(index);
  };

  const refValues = reference ? [reference.value] : [];
  const scale = niceScale(zeroBased ? 0 : Math.min(...values, ...refValues), Math.max(...values, ...refValues));
  const m = { l: 48, r: 14, t: 14, b: showXAxis ? 26 : 8 };
  const n = points.length;
  const pw = Math.max(0, width - m.l - m.r);
  const ph = height - m.t - m.b;
  const x = (i: number) => m.l + (n > 1 ? (i / (n - 1)) * pw : pw / 2);
  const y = (v: number) => m.t + ph - ((v - scale.min) / (scale.max - scale.min)) * ph;

  let line = '';
  points.forEach((p, i) => {
    if (p.value === null) return;
    line += `${i === first || points[i - 1]?.value === null ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`;
  });
  const fill = area && zeroBased ? `M${x(first).toFixed(1)},${y(scale.min)}${line.replace(/M/g, 'L')}L${x(last).toFixed(1)},${y(scale.min)}Z` : null;
  const step = labelStep(n, pw);

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const raw = n > 1 && pw > 0 ? Math.round(((px - m.l) / pw) * (n - 1)) : 0;
    setEngaged(true);
    setActive(Math.min(last, Math.max(first, raw)));
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = nextIndex(e.key, active, first, last);
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
  };
  const leave = () => {
    setEngaged(false);
    setActive(null);
  };

  const shown = active !== null && points[active]?.value !== null ? active : null;
  const shownValue = shown !== null ? (points[shown].value as number) : null;
  const heading = shown !== null ? (points[shown].title ?? points[shown].label) : '';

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
      onPointerLeave={leave}
      onFocus={() => {
        setEngaged(true);
        if (active === null) setActive(last);
      }}
      onBlur={leave}
      onKeyDown={onKeyDown}
    >
      {width > 0 ? (
        <svg width={width} height={height} className="block" aria-hidden="true">
          {scale.ticks.map((t) => (
            <g key={t}>
              <line x1={m.l} x2={width - m.r} y1={y(t)} y2={y(t)} stroke={t === scale.min ? 'var(--fh-hairline)' : 'var(--fh-hairline-soft)'} strokeWidth={1} />
              <text x={m.l - 8} y={y(t)} dy="0.32em" textAnchor="end" style={AXIS_TEXT}>
                {axisFormat(t)}
              </text>
            </g>
          ))}
          {showXAxis
            ? points.map((p, i) =>
                i % step === 0 ? (
                  <text key={i} x={x(i)} y={height - 8} textAnchor={i === 0 ? 'start' : x(i) > width - 36 ? 'end' : 'middle'} style={AXIS_TEXT}>
                    {p.label}
                  </text>
                ) : null,
              )
            : null}
          {fill ? <path d={fill} fill="var(--chart-series)" opacity={0.1} /> : null}
          {reference ? (
            <g>
              <line x1={m.l} x2={width - m.r} y1={y(reference.value)} y2={y(reference.value)} stroke="var(--fh-muted)" strokeWidth={1.5} strokeDasharray="6 4" />
              <text x={width - m.r} y={y(reference.value) - 6} textAnchor="end" style={AXIS_TEXT}>
                {reference.label}
              </text>
            </g>
          ) : null}
          {shown !== null ? <line x1={x(shown)} x2={x(shown)} y1={m.t} y2={m.t + ph} stroke="var(--fh-border-strong)" strokeWidth={1} /> : null}
          <path d={line} fill="none" stroke="var(--chart-series)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={x(last)} cy={y(points[last].value as number)} r={4} fill="var(--chart-series)" stroke="var(--fh-canvas)" strokeWidth={2} />
          {shown !== null && shownValue !== null ? <circle cx={x(shown)} cy={y(shownValue)} r={5} fill="var(--chart-series-strong)" stroke="var(--fh-canvas)" strokeWidth={2} /> : null}
        </svg>
      ) : null}
      {engaged && shown !== null && shownValue !== null ? (
        <ChartTooltip x={x(shown)} y={m.t} bounds={width} title={heading} rows={[{ name: seriesName, value: format(shownValue), keyed: true }, ...(extraRows?.(shown) ?? [])]} />
      ) : null}
      <span className="sr-only" aria-live="polite">
        {engaged && shown !== null && shownValue !== null ? `${heading}: ${seriesName} ${format(shownValue)}` : ''}
      </span>
    </div>
  );
}
