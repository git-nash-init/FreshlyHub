'use client';

import type { ReactNode } from 'react';
import { useElementWidth } from '@/components/charts/frame';

/**
 * A drawn, stylised map of the Guwahati service area. It is not to scale and carries no map
 * tiles: zones sit roughly where they are in the city, with the Brahmaputra along the north.
 * Positions use the same 0 to 1 grid as `Rider.position`.
 */

export interface MapPosition {
  x: number;
  y: number;
}

export const ZONES: (MapPosition & { name: string })[] = [
  { name: 'Panbazar', x: 0.25, y: 0.27 },
  { name: 'Uzan Bazar', x: 0.4, y: 0.19 },
  { name: 'Chandmari', x: 0.58, y: 0.2 },
  { name: 'Silpukhuri', x: 0.46, y: 0.33 },
  { name: 'Zoo Road', x: 0.63, y: 0.39 },
  { name: 'Ulubari', x: 0.31, y: 0.46 },
  { name: 'Ganeshguri', x: 0.5, y: 0.57 },
  { name: 'Kahilipara', x: 0.34, y: 0.72 },
  { name: 'Beltola', x: 0.63, y: 0.76 },
  { name: 'Six Mile', x: 0.79, y: 0.61 },
  { name: 'Khanapara', x: 0.87, y: 0.83 },
];

const ROADS: string[][] = [
  ['Panbazar', 'Uzan Bazar', 'Chandmari'],
  ['Panbazar', 'Ulubari', 'Ganeshguri', 'Six Mile', 'Khanapara'],
  ['Chandmari', 'Zoo Road', 'Ganeshguri'],
  ['Uzan Bazar', 'Silpukhuri', 'Zoo Road'],
  ['Ulubari', 'Kahilipara', 'Beltola', 'Khanapara'],
  ['Ganeshguri', 'Beltola'],
];

const CENTRE: MapPosition = { x: 0.5, y: 0.5 };
export const zonePosition = (area: string): MapPosition => ZONES.find((z) => z.name.toLowerCase() === area.trim().toLowerCase()) ?? CENTRE;

/** Rough road distance between two map positions. The drawn area is about 11 km by 8 km. */
export const distanceKm = (a: MapPosition, b: MapPosition) => Math.round(Math.hypot((a.x - b.x) * 11, (a.y - b.y) * 8) * 1.25 * 10) / 10;

const PAD_X = 18;
const PAD_Y = 14;
/** Converts a 0 to 1 position into pixels inside a map of the given size. */
export const mapPoint = (pos: MapPosition, width: number, height: number) => ({ x: PAD_X + pos.x * (width - PAD_X * 2), y: PAD_Y + pos.y * (height - PAD_Y * 2) });

const LABEL = { fontSize: 11, fontWeight: 500, fill: 'var(--fh-muted)' } as const;

/** The drawn base: river, main roads and zone names. Children are drawn on top in the same pixel space. */
export function CityMap({ width, height, labels = 'all', children, title }: { width: number; height: number; labels?: 'all' | 'none' | string; children?: ReactNode; title: string }) {
  const at = (name: string) => mapPoint(zonePosition(name), width, height);
  const river = `M0,0H${width}V${height * 0.07}C${width * 0.78},${height * 0.015} ${width * 0.6},${height * 0.11} ${width * 0.4},${height * 0.06}S${width * 0.12},${height * 0.13} 0,${height * 0.1}Z`;
  const zoneRadius = Math.max(14, Math.min(30, width * 0.04));
  return (
    <svg width={width} height={height} role="img" aria-label={title} className="block">
      <rect width={width} height={height} fill="var(--fh-surface-soft)" />
      <path d={river} fill="var(--fh-info-tint)" />
      {labels === 'all' ? (
        <text x={width * 0.75} y={height * 0.045} textAnchor="middle" style={{ ...LABEL, fill: 'var(--fh-info)' }}>
          Brahmaputra
        </text>
      ) : null}
      {ZONES.map((zone) => {
        const p = mapPoint(zone, width, height);
        return <circle key={zone.name} cx={p.x} cy={p.y} r={zoneRadius} fill="var(--fh-surface-strong)" />;
      })}
      {ROADS.map((road) => (
        <polyline key={road.join('-')} points={road.map((name) => `${at(name).x.toFixed(1)},${at(name).y.toFixed(1)}`).join(' ')} fill="none" stroke="var(--fh-canvas)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {ZONES.map((zone) => {
        if (labels === 'none' || (labels !== 'all' && labels.toLowerCase() !== zone.name.toLowerCase())) return null;
        const p = mapPoint(zone, width, height);
        return (
          <text key={zone.name} x={p.x} y={p.y - zoneRadius - 5} textAnchor="middle" style={LABEL}>
            {zone.name}
          </text>
        );
      })}
      {children}
    </svg>
  );
}

/** Small map for an address card: the base map with a pin on the delivery area. */
export function AddressMap({ area }: { area: string }) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const height = 168;
  const known = ZONES.some((z) => z.name.toLowerCase() === area.trim().toLowerCase());
  const pin = mapPoint(zonePosition(area), width, height);
  return (
    <div ref={ref} className="relative overflow-hidden rounded-sm border border-hairline" style={{ height }}>
      {width > 0 ? (
        <CityMap width={width} height={height} labels={known ? area : 'none'} title={known ? `Map preview with a pin on ${area}` : 'Map preview. This area is not on the drawn map.'}>
          {known ? (
            <g transform={`translate(${pin.x.toFixed(1)},${pin.y.toFixed(1)})`}>
              <circle r={11} fill="var(--fh-primary)" opacity={0.18} />
              <circle r={5.5} fill="var(--fh-primary)" stroke="var(--fh-canvas)" strokeWidth={2} />
            </g>
          ) : null}
        </CityMap>
      ) : null}
      <span className="absolute bottom-2 left-2 rounded-[6px] bg-canvas px-1.5 py-[3px] text-badge text-muted shadow-float">Map preview</span>
    </div>
  );
}
