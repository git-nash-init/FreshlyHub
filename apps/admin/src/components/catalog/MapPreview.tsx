import { Badge, cn } from '@freshlyhub/ui-web';

export interface MapPin {
  id: string;
  /** Position across the map, 0 to 1 on each axis. */
  x: number;
  y: number;
  label: string;
  highlighted?: boolean;
}

export interface MapZone {
  id: string;
  x: number;
  y: number;
  label: string;
  active: boolean;
  /** Zones served by the same hub share a group so they can be told apart by outline as well as tint. */
  group: number;
}

const W = 400;
const H = 250;

/** Places a real coordinate on the stylised Guwahati map. */
export function projectLatLng(lat: number, lng: number): { x: number; y: number } {
  const x = (lng - 91.72) / (91.83 - 91.72);
  const y = 1 - (lat - 26.105) / (26.205 - 26.105);
  return { x: Math.min(0.96, Math.max(0.04, x)), y: Math.min(0.94, Math.max(0.06, y)) };
}

/**
 * A drawn, not-to-scale map of the delivery area: the Brahmaputra along the north, a few arterial
 * roads, and whatever pins and zones the page passes in. It is always labelled "Map preview".
 */
export function MapPreview({ pins = [], zones = [], label, className }: { pins?: MapPin[]; zones?: MapZone[]; label: string; className?: string }) {
  return (
    <figure className={cn('relative overflow-hidden rounded-md border border-hairline bg-surface-soft', className)}>
      <Badge tone="dark" className="absolute left-3 top-3">
        Map preview
      </Badge>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full">
        <path d={`M0 0 H${W} V18 C330 34 290 12 230 24 C170 36 120 14 60 26 C36 30 16 26 0 30 Z`} fill="var(--fh-info-tint)" />
        <text x={W - 12} y={14} textAnchor="end" fontSize="9" fill="var(--fh-info)">
          Brahmaputra
        </text>
        <g fill="none" stroke="var(--fh-hairline)" strokeLinecap="round">
          <path d="M70 44 C140 60 190 92 232 132 C262 160 284 196 300 236" strokeWidth="5" />
          <path d="M28 96 C110 84 190 74 262 82 C310 88 350 96 392 104" strokeWidth="4" />
          <path d="M150 40 C160 96 174 150 186 236" strokeWidth="3" />
          <path d="M232 132 C280 138 330 150 392 170" strokeWidth="3" />
          <path d="M40 190 C110 178 180 172 240 176" strokeWidth="3" />
        </g>

        {zones.map((zone) => {
          const cx = zone.x * W;
          const cy = zone.y * H;
          return (
            <g key={zone.id} opacity={zone.active ? 1 : 0.55}>
              <circle cx={cx} cy={cy} r={26} fill={zone.active ? (zone.group === 0 ? 'var(--fh-primary-tint)' : 'var(--fh-warning-tint)') : 'var(--fh-surface-strong)'} stroke={zone.group === 0 ? 'var(--fh-primary)' : 'var(--fh-warning)'} strokeWidth="1.5" strokeDasharray={zone.active ? (zone.group === 0 ? undefined : '6 3') : '2 4'} />
              <text x={cx} y={cy + 3} textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--fh-ink)">
                {zone.label}
              </text>
              {zone.active ? null : (
                <text x={cx} y={cy + 14} textAnchor="middle" fontSize="8" fill="var(--fh-muted)">
                  paused
                </text>
              )}
            </g>
          );
        })}

        {pins.map((pin) => {
          const cx = pin.x * W;
          const cy = pin.y * H;
          const anchorEnd = pin.x > 0.7;
          return (
            <g key={pin.id}>
              <circle cx={cx} cy={cy} r={pin.highlighted ? 7 : 4.5} fill={pin.highlighted ? 'var(--fh-primary)' : 'var(--fh-ink)'} stroke="var(--fh-canvas)" strokeWidth="2" />
              <text x={anchorEnd ? cx - 10 : cx + 10} y={cy + 3.5} textAnchor={anchorEnd ? 'end' : 'start'} fontSize={pin.highlighted ? 10 : 9} fontWeight={pin.highlighted ? 700 : 500} fill={pin.highlighted ? 'var(--fh-ink)' : 'var(--fh-muted)'} stroke="var(--fh-surface-soft)" strokeWidth="3" paintOrder="stroke">
                {pin.label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="border-t border-hairline bg-canvas px-3 py-2 text-caption-sm text-muted">Drawn for orientation only. Positions are approximate and the map is not to scale.</figcaption>
    </figure>
  );
}
