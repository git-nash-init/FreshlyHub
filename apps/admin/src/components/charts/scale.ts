/** Maths shared by the hand-built charts. No rendering here. */

export interface Scale {
  min: number;
  max: number;
  ticks: number[];
}

/** Rounds a data range out to clean numbers and returns the ticks between them. */
export function niceScale(lo: number, hi: number, count = 4): Scale {
  const top = hi > lo ? hi : lo + count;
  const rough = (top - lo) / count;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const n = rough / pow;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow;
  const min = Math.floor(lo / step) * step;
  const max = Math.ceil(top / step) * step;
  const ticks: number[] = [];
  for (let v = min; v <= max + step / 2; v += step) ticks.push(Number(v.toFixed(6)));
  return { min, max, ticks };
}

/** How many positions to skip between x-axis labels so they never touch. */
export function labelStep(count: number, plotWidth: number, minGap = 56): number {
  return Math.max(1, Math.ceil(count / Math.max(1, Math.floor(plotWidth / minGap))));
}

/** Arrow-key movement along a chart. Returns undefined for keys the chart does not handle. */
export function nextIndex(key: string, current: number | null, first: number, last: number, vertical = false): number | null | undefined {
  const back = vertical ? 'ArrowUp' : 'ArrowLeft';
  const forward = vertical ? 'ArrowDown' : 'ArrowRight';
  if (key === 'Escape') return null;
  if (key === 'Home') return first;
  if (key === 'End') return last;
  if (key === back) return current === null ? last : Math.max(first, current - 1);
  if (key === forward) return current === null ? first : Math.min(last, current + 1);
  return undefined;
}

/** Path for a column with a rounded top and a square foot on the baseline. */
export function columnPath(x: number, y: number, w: number, h: number, radius = 4): string {
  const r = Math.max(0, Math.min(radius, w / 2, h));
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}
