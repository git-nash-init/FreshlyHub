import { LogoMark } from '@freshlyhub/ui-web';
import { cx } from './ui';

const SIZE = 25;

/** True inside one of the three corner finder squares (including their quiet ring). */
function finder(x: number, y: number): 'dark' | 'light' | null {
  const corners: [number, number][] = [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]];
  for (const [cx0, cy0] of corners) {
    const dx = x - cx0;
    const dy = y - cy0;
    if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) {
      if (dx < 0 || dx > 6 || dy < 0 || dy > 6) return 'light';
      const ring = dx === 0 || dx === 6 || dy === 0 || dy === 6;
      const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
      return ring || core ? 'dark' : 'light';
    }
  }
  return null;
}

/** A fixed, decorative pattern. It only stands in for the real code and does not scan. */
function cells(): [number, number][] {
  const out: [number, number][] = [];
  let seed = 20261225;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const f = finder(x, y);
      const centre = Math.abs(x - 12) <= 3 && Math.abs(y - 12) <= 3;
      if (centre) continue;
      if (f === 'dark' || (f === null && seed % 100 < 46)) out.push([x, y]);
    }
  }
  return out;
}

const CELLS = cells();

export function QrPlaceholder({ className }: { className?: string }) {
  return (
    <figure className={cx('w-full max-w-[220px]', className)}>
      <div className="relative rounded-md border border-hairline bg-canvas p-3">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="block w-full text-ink" role="img" aria-label="Placeholder for the app download QR code" shapeRendering="crispEdges">
          {CELLS.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" />
          ))}
        </svg>
        <span className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-sm bg-canvas">
          <LogoMark size={34} />
        </span>
      </div>
      <figcaption className="mt-2 text-caption-sm text-muted">Sample code. The real one goes live with the apps.</figcaption>
    </figure>
  );
}
