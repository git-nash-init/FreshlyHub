import { buildRoute, planRide, type RidePlan } from '@freshlyhub/core';
import { cn } from '@freshlyhub/ui-web';
import { RideBike } from './RideBike';

export interface MapPoint {
  /** 0 to 1 across the map. */
  x: number;
  /** 0 to 1 down the map. */
  y: number;
}

const W = 360;
const H = 240;

/** Where the hub and the customer sit on the drawn streets. Both are on roads so the route follows them. */
export const MAP_STORE: MapPoint = { x: 0.22, y: 0.25 };
export const MAP_HOME: MapPoint = { x: 0.547, y: 0.8 };

/** Route used by tracking: store to customer along the drawn streets (along the road, then down the lane). */
export function routePoint(store: MapPoint, pin: MapPoint, progress: number): MapPoint {
  const corner = { x: pin.x, y: store.y };
  const first = Math.abs(corner.x - store.x) * W;
  const second = Math.abs(pin.y - corner.y) * H;
  const total = first + second || 1;
  const travelled = Math.max(0, Math.min(1, progress)) * total;
  if (travelled <= first) return { x: store.x + ((corner.x - store.x) * travelled) / (first || 1), y: store.y };
  return { x: corner.x, y: corner.y + ((pin.y - corner.y) * (travelled - first)) / (second || 1) };
}

/** The bike sets off just clear of the store marker and stops just short of the pin, so it covers neither. */
const LEAVE_GAP = 16;
const ARRIVE_GAP = 20;

/** The ride from the store to the pin, along the main road and down the lane, taking `seconds` from leaving to pulling up outside. */
export function planMapRide(store: MapPoint, pin: MapPoint, seconds: number): RidePlan {
  const from = { x: store.x * W, y: store.y * H };
  const to = { x: pin.x * W, y: pin.y * H };
  const route = buildRoute([from, { x: to.x, y: from.y }, to]);
  const start = Math.min(LEAVE_GAP, route.length * 0.15);
  return planRide(route, { duration: seconds, from: start, to: Math.max(start, route.length - Math.min(ARRIVE_GAP, route.length * 0.2)) });
}

const ld = (light: string, dark: string) => ({ fill: `light-dark(${light}, ${dark})` });
const ldStroke = (light: string, dark: string) => ({ stroke: `light-dark(${light}, ${dark})` });

export interface MapPreviewProps {
  /** Delivery address pin. */
  pin?: MapPoint;
  /** Store the order leaves from. */
  store?: MapPoint;
  /** Rider position; drawn on the route between store and pin. */
  rider?: MapPoint;
  /** Draw the dashed route from store to pin. */
  route?: boolean;
  /** A planned ride. The dashed route follows its streets. */
  plan?: RidePlan;
  /** When the rider left, in milliseconds. With a plan, the delivery bike is drawn riding it. */
  rideStartedAt?: number;
  /** Describes what the map shows right now, for screen readers. */
  label: string;
  className?: string;
}

/**
 * A drawn map of a Guwahati neighbourhood with the Brahmaputra along the top. It stands in for a live
 * map until a maps key and backend are connected, which is why the corner badge calls it a preview.
 */
export function MapPreview({ pin, store, rider, route, plan, rideStartedAt, label, className }: MapPreviewProps) {
  const px = (p: MapPoint) => ({ x: p.x * W, y: p.y * H });
  const s = store ? px(store) : undefined;
  const p = pin ? px(pin) : undefined;
  const r = rider ? px(rider) : undefined;
  const travelled = s && p && r ? (Math.abs(r.y - s.y) < 0.5 ? `M${s.x} ${s.y}H${r.x}` : `M${s.x} ${s.y}H${p.x}V${r.y}`) : undefined;

  return (
    <div className={cn('relative overflow-hidden rounded-md', className)} style={{ backgroundColor: 'light-dark(#EEF2EC, #1B211D)' }}>
      <svg role="img" aria-label={label} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <rect width={W} height={H} style={ld('#EEF2EC', '#1B211D')} />
        {/* river */}
        <path d={`M0 0H${W}V34C300 52 250 22 190 38S70 58 0 40Z`} style={ld('#CFE4F1', '#17303F')} />
        {/* blocks */}
        <g style={ld('#E3E9E1', '#232A25')}>
          <rect x="14" y="70" width="86" height="54" rx="6" />
          <rect x="118" y="70" width="70" height="54" rx="6" />
          <rect x="206" y="70" width="140" height="54" rx="6" />
          <rect x="14" y="142" width="60" height="84" rx="6" />
          <rect x="92" y="142" width="96" height="84" rx="6" />
          <rect x="270" y="142" width="76" height="84" rx="6" />
        </g>
        <rect x="206" y="142" width="46" height="84" rx="6" style={ld('#D5EBD3', '#1E3526')} />
        {/* roads */}
        <g strokeLinecap="round" fill="none" style={ldStroke('#FFFFFF', '#2F3732')}>
          <path d={`M0 60H${W}`} strokeWidth="10" />
          <path d={`M0 133H${W}`} strokeWidth="8" />
          <path d="M109 60V240" strokeWidth="8" />
          <path d="M197 60V240" strokeWidth="10" />
          <path d="M261 133V240" strokeWidth="6" />
          <path d="M83 133V240" strokeWidth="6" />
        </g>
        {route && s && p ? <path d={plan ? plan.route.d : `M${s.x} ${s.y}H${p.x}V${p.y}`} stroke="var(--fh-ink)" strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" fill="none" /> : null}
        {travelled ? <path d={travelled} stroke="var(--fh-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
        {s ? (
          <g>
            <circle cx={s.x} cy={s.y} r="11" fill="var(--fh-ink)" />
            <path d={`M${s.x - 5} ${s.y - 1}h10v6h-10z M${s.x - 6} ${s.y - 4}h12l-1 3h-10z`} fill="var(--fh-canvas)" />
          </g>
        ) : null}
        {p ? (
          <g>
            <circle cx={p.x} cy={p.y + 13} r="5" fill="rgba(0,0,0,0.18)" />
            <path d={`M${p.x} ${p.y + 14}c-7-8-11-13-11-19a11 11 0 0 1 22 0c0 6-4 11-11 19Z`} fill="var(--fh-primary)" />
            <circle cx={p.x} cy={p.y - 5} r="4" fill="#FFFFFF" />
          </g>
        ) : null}
        {r ? (
          // The position updates once a second; the linear transition turns those steps into steady travel.
          <g style={{ transform: `translate(${r.x}px, ${r.y}px)`, transition: 'transform 1s linear' }}>
            <circle r="16" fill="var(--fh-primary)" opacity="0.18" />
            <circle r="9" fill="#FFC83D" stroke="#FFFFFF" strokeWidth="3" />
          </g>
        ) : null}
        {plan && rideStartedAt !== undefined ? <RideBike plan={plan} startedAt={rideStartedAt} /> : null}
      </svg>
      <span className="absolute left-3 top-3 rounded-full bg-canvas px-2.5 py-1 text-badge text-ink shadow-float">Map preview</span>
    </div>
  );
}
