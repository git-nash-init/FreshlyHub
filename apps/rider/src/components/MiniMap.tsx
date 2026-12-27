import { buildRoute, planRide, type RidePlan } from '@freshlyhub/core';
import { ParkedBike, RideBike, useTheme } from '@freshlyhub/ui-native';
import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export interface MapPoint {
  /** 0 to 1 across the map. */
  x: number;
  /** 0 to 1 down the map. */
  y: number;
}

export interface MiniMapProps {
  height?: number;
  /** Customer's address pin. */
  pin?: MapPoint;
  /** Store the order is collected from. */
  store?: MapPoint;
  /** The partner's own position while they are not riding a route: the bike is drawn standing here. */
  rider?: MapPoint;
  /** Draw the dotted route between these two points, along the streets. */
  route?: { from: MapPoint; to: MapPoint };
  /**
   * A planned ride (see planJobRide): the partner's bike is drawn riding it and the dotted route follows it.
   * `startedAt` is when they set off, in milliseconds.
   */
  ride?: { plan: RidePlan; startedAt: number };
  /** Soft ring around the partner, for the "looking for orders" state. */
  searchRing?: boolean;
  radius?: number;
  /** Read by screen readers in place of the drawing. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

const W = 360;
const H = 240;

/** A point along the drawn route: along the street first, then up the lane, so it reads as a road and not a straight line. */
export function routePoint(from: MapPoint, to: MapPoint, progress: number): MapPoint {
  const corner = { x: to.x, y: from.y };
  const first = Math.abs(corner.x - from.x);
  const second = Math.abs(to.y - corner.y);
  const total = first + second || 1;
  const travelled = Math.max(0, Math.min(1, progress)) * total;
  if (travelled <= first) return { x: from.x + ((corner.x - from.x) * travelled) / (first || 1), y: from.y };
  return { x: corner.x, y: corner.y + ((to.y - corner.y) * (travelled - first)) / (second || 1) };
}

/** The bike stops this far short of the store or the pin, so it does not cover the marker. */
const ARRIVE_GAP = 20;

/**
 * The ride between two points on the map: along the street first, then up the lane, taking `seconds`.
 * `leaveGap` is how far along the route the bike starts, to clear a marker at the starting point.
 */
export function planJobRide(from: MapPoint, to: MapPoint, seconds: number, leaveGap = 0): RidePlan {
  const a = { x: from.x * W, y: from.y * H };
  const b = { x: to.x * W, y: to.y * H };
  const route = buildRoute([a, { x: b.x, y: a.y }, b]);
  const start = Math.min(leaveGap, route.length * 0.15);
  return planRide(route, { duration: seconds, from: start, to: Math.max(start, route.length - Math.min(ARRIVE_GAP, route.length * 0.2)) });
}

/** Where a job's store and customer sit on the drawn map. Picked from the order number so each job looks different but stays stable. */
export function jobMapPoints(orderNumber: string): { start: MapPoint; store: MapPoint; pin: MapPoint } {
  const n = Number(orderNumber.replace(/\D/g, '').slice(-2)) || 0;
  const layouts = [
    { start: { x: 0.14, y: 0.84 }, store: { x: 0.55, y: 0.55 }, pin: { x: 0.86, y: 0.22 } },
    { start: { x: 0.9, y: 0.86 }, store: { x: 0.55, y: 0.55 }, pin: { x: 0.2, y: 0.3 } },
    { start: { x: 0.12, y: 0.3 }, store: { x: 0.3, y: 0.55 }, pin: { x: 0.82, y: 0.82 } },
  ];
  return layouts[n % layouts.length];
}

/**
 * A drawn map of a Guwahati neighbourhood with the Brahmaputra along the top.
 * It stands in for a live map until a maps key and backend are connected.
 */
export function MiniMap({ height = 200, pin, store, rider, route, ride, searchRing, radius = 14, label = 'Map of the delivery area', style }: MiniMapProps) {
  const { colors, isDark } = useTheme();
  const [size, setSize] = useState<{ width: number; height: number }>();
  // The drawing is scaled to cover its box and centred, the same way the Svg below crops it.
  const unit = size ? Math.max(size.width / W, size.height / H) : 0;
  // Map artwork tones. They sit under the theme colours used for every marker and line.
  const land = isDark ? '#1B211D' : '#EEF2EC';
  const block = isDark ? '#232A25' : '#E3E9E1';
  const road = isDark ? '#2F3732' : '#FFFFFF';
  const water = isDark ? '#17303F' : '#CFE4F1';
  const park = isDark ? '#1E3526' : '#D5EBD3';
  const px = (p: MapPoint) => ({ x: p.x * W, y: p.y * H });
  const s = store ? px(store) : undefined;
  const p = pin ? px(pin) : undefined;
  const r = rider ? px(rider) : undefined;
  const a = route ? px(route.from) : undefined;
  const b = route ? px(route.to) : undefined;
  return (
    <View
      style={[{ height, borderRadius: radius, overflow: 'hidden', backgroundColor: land }, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      onLayout={ride ? (event) => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height }) : undefined}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <Rect width={W} height={H} fill={land} />
        <Path d={`M0 0H${W}V34C300 52 250 22 190 38S70 58 0 40Z`} fill={water} />
        <G fill={block}>
          <Rect x="14" y="70" width="86" height="54" rx="6" />
          <Rect x="118" y="70" width="70" height="54" rx="6" />
          <Rect x="206" y="70" width="140" height="54" rx="6" />
          <Rect x="14" y="142" width="60" height="84" rx="6" />
          <Rect x="92" y="142" width="96" height="84" rx="6" />
          <Rect x="270" y="142" width="76" height="84" rx="6" />
        </G>
        <Rect x="206" y="142" width="46" height="84" rx="6" fill={park} />
        <G stroke={road} strokeLinecap="round" fill="none">
          <Path d={`M0 60H${W}`} strokeWidth="10" />
          <Path d={`M0 133H${W}`} strokeWidth="8" />
          <Path d="M109 60V240" strokeWidth="8" />
          <Path d="M197 60V240" strokeWidth="10" />
          <Path d="M261 133V240" strokeWidth="6" />
          <Path d="M83 133V240" strokeWidth="6" />
        </G>
        {ride ? (
          <Path d={ride.plan.route.d} stroke={colors.ink} strokeWidth="4" strokeDasharray="1 8" strokeLinecap="round" fill="none" />
        ) : a && b ? (
          <Path d={`M${a.x} ${a.y}H${b.x}V${b.y}`} stroke={colors.ink} strokeWidth="4" strokeDasharray="1 8" strokeLinecap="round" fill="none" />
        ) : null}
        {s ? (
          <G>
            <Circle cx={s.x} cy={s.y} r="13" fill={colors.ink} />
            <Path d={`M${s.x - 5} ${s.y - 1}h10v6h-10z M${s.x - 6} ${s.y - 4}h12l-1 3h-10z`} fill={colors.canvas} />
          </G>
        ) : null}
        {p ? (
          <G>
            <Circle cx={p.x} cy={p.y + 13} r="5" fill={colors.black} opacity="0.18" />
            <Path d={`M${p.x} ${p.y + 14}c-7-8-11-13-11-19a11 11 0 0 1 22 0c0 6-4 11-11 19Z`} fill={colors.primary} />
            <Circle cx={p.x} cy={p.y - 5} r="4" fill={colors.onPrimary} />
          </G>
        ) : null}
        {r ? (
          <G>
            {searchRing ? <Circle cx={r.x} cy={r.y} r="44" fill={colors.primary} opacity="0.1" /> : null}
            {searchRing ? <Circle cx={r.x} cy={r.y} r="28" fill={colors.primary} opacity="0.14" /> : null}
            <Circle cx={r.x} cy={r.y} r="17" fill={colors.primary} opacity="0.22" />
            <ParkedBike x={r.x} y={r.y} />
          </G>
        ) : null}
      </Svg>
      {ride && size ? (
        <RideBike plan={ride.plan} startedAt={ride.startedAt} unit={unit} offsetX={(size.width - W * unit) / 2} offsetY={(size.height - H * unit) / 2} haloColor={colors.primary} />
      ) : null}
    </View>
  );
}
