import type { RidePlan } from '@freshlyhub/core';
import { useTheme } from '@freshlyhub/ui-native';
import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { RideBike } from './RideBike';

export interface MapPoint {
  /** 0 to 1 across the map. */
  x: number;
  /** 0 to 1 down the map. */
  y: number;
}

export interface MiniMapProps {
  height?: number;
  /** Delivery address pin. */
  pin?: MapPoint;
  /** Store the order leaves from. */
  store?: MapPoint;
  /** Rider position; drawn on the route between store and pin. */
  rider?: MapPoint;
  /** Draw the dashed route from store to pin. */
  route?: boolean;
  /**
   * A planned ride: the delivery bike is drawn riding it and the dashed route follows the same streets.
   * `startedAt` is when the rider left, in milliseconds; without it the bike waits at the start.
   */
  ride?: { plan: RidePlan; startedAt?: number };
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

const W = 360;
const H = 240;

/** Route used by tracking: store to customer along the drawn streets. Points are in map units. */
export function routePoint(store: MapPoint, pin: MapPoint, progress: number): MapPoint {
  // An L-shaped path (along the street, then up the lane) reads as a road route rather than a straight line.
  const corner = { x: pin.x, y: store.y };
  const first = Math.abs(corner.x - store.x);
  const second = Math.abs(pin.y - corner.y);
  const total = first + second || 1;
  const travelled = Math.max(0, Math.min(1, progress)) * total;
  if (travelled <= first) return { x: store.x + ((corner.x - store.x) * travelled) / (first || 1), y: store.y };
  return { x: corner.x, y: corner.y + ((pin.y - corner.y) * (travelled - first)) / (second || 1) };
}

/**
 * A drawn map of a Guwahati neighbourhood with the Brahmaputra along the top.
 * It stands in for a live map until a maps key and backend are connected.
 */
export function MiniMap({ height = 200, pin, store, rider, route, ride, radius = 14, style }: MiniMapProps) {
  const { colors, isDark } = useTheme();
  const [size, setSize] = useState<{ width: number; height: number }>();
  // The drawing is scaled to cover its box and centred, the same way the Svg below crops it.
  const unit = size ? Math.max(size.width / W, size.height / H) : 0;
  const land = isDark ? '#1B211D' : '#EEF2EC';
  const block = isDark ? '#232A25' : '#E3E9E1';
  const road = isDark ? '#2F3732' : '#FFFFFF';
  const water = isDark ? '#17303F' : '#CFE4F1';
  const park = isDark ? '#1E3526' : '#D5EBD3';
  const px = (p: MapPoint) => ({ x: p.x * W, y: p.y * H });
  const s = store ? px(store) : undefined;
  const p = pin ? px(pin) : undefined;
  const r = rider ? px(rider) : undefined;
  return (
    <View
      style={[{ height, borderRadius: radius, overflow: 'hidden', backgroundColor: land }, style]}
      accessibilityRole="image"
      accessibilityLabel="Map of the delivery area"
      onLayout={ride ? (event) => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height }) : undefined}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <Rect width={W} height={H} fill={land} />
        {/* river */}
        <Path d={`M0 0H${W}V34C300 52 250 22 190 38S70 58 0 40Z`} fill={water} />
        {/* blocks */}
        <G fill={block}>
          <Rect x="14" y="70" width="86" height="54" rx="6" />
          <Rect x="118" y="70" width="70" height="54" rx="6" />
          <Rect x="206" y="70" width="140" height="54" rx="6" />
          <Rect x="14" y="142" width="60" height="84" rx="6" />
          <Rect x="92" y="142" width="96" height="84" rx="6" />
          <Rect x="270" y="142" width="76" height="84" rx="6" />
        </G>
        <Rect x="206" y="142" width="46" height="84" rx="6" fill={park} />
        {/* roads */}
        <G stroke={road} strokeLinecap="round" fill="none">
          <Path d={`M0 60H${W}`} strokeWidth="10" />
          <Path d={`M0 133H${W}`} strokeWidth="8" />
          <Path d="M109 60V240" strokeWidth="8" />
          <Path d="M197 60V240" strokeWidth="10" />
          <Path d="M261 133V240" strokeWidth="6" />
          <Path d="M83 133V240" strokeWidth="6" />
        </G>
        {route && s && p ? <Path d={ride ? ride.plan.route.d : `M${s.x} ${s.y}H${p.x}V${p.y}`} stroke={colors.ink} strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" fill="none" /> : null}
        {s ? (
          <G>
            <Circle cx={s.x} cy={s.y} r="11" fill={colors.ink} />
            <Path d={`M${s.x - 5} ${s.y - 1}h10v6h-10z M${s.x - 6} ${s.y - 4}h12l-1 3h-10z`} fill={colors.canvas} />
          </G>
        ) : null}
        {p ? (
          <G>
            <Circle cx={p.x} cy={p.y + 13} r="5" fill="rgba(0,0,0,0.18)" />
            <Path d={`M${p.x} ${p.y + 14}c-7-8-11-13-11-19a11 11 0 0 1 22 0c0 6-4 11-11 19Z`} fill={colors.primary} />
            <Circle cx={p.x} cy={p.y - 5} r="4" fill="#FFFFFF" />
          </G>
        ) : null}
        {r ? (
          <G>
            <Circle cx={r.x} cy={r.y} r="16" fill={colors.primary} opacity="0.18" />
            <Circle cx={r.x} cy={r.y} r="9" fill="#FFC83D" stroke="#FFFFFF" strokeWidth="3" />
          </G>
        ) : null}
      </Svg>
      {ride && size ? (
        <RideBike plan={ride.plan} startedAt={ride.startedAt} unit={unit} offsetX={(size.width - W * unit) / 2} offsetY={(size.height - H * unit) / 2} haloColor={colors.primary} />
      ) : null}
    </View>
  );
}
