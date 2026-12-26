import { buildRoute, planRide, type Address, type RidePlan } from '@freshlyhub/core';
import type { MapPoint } from '@/components/MiniMap';

/** MiniMap draws on a 360 by 240 canvas and crops it to fill its box. */
export const MAP_CANVAS = { width: 360, height: 240 };

/** The patch of Guwahati the drawn map stands for. */
const LAT_TOP = 26.195;
const LNG_LEFT = 91.735;
const SPAN = 0.075;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** Keeps the pin on land: below the river and inside the frame. */
export function clampPin(point: MapPoint): MapPoint {
  return { x: clamp(point.x, 0.08, 0.92), y: clamp(point.y, 0.32, 0.9) };
}

export function latLngFromPoint(point: MapPoint): { lat: number; lng: number } {
  return {
    lat: Number((LAT_TOP - point.y * SPAN).toFixed(5)),
    lng: Number((LNG_LEFT + point.x * SPAN).toFixed(5)),
  };
}

export function pointFromLatLng(lat: number, lng: number): MapPoint {
  return clampPin({ x: (lng - LNG_LEFT) / SPAN, y: (LAT_TOP - lat) / SPAN });
}

/** Where a new address pin starts: the middle of the neighbourhood. */
export const DEFAULT_PIN: MapPoint = { x: 0.55, y: 0.6 };

/** The store sits on the main road at the top of the map. */
export const STORE_POINT: MapPoint = { x: 0.14, y: 0.25 };

/** Pin for tracking. Kept clear of the store so the route always has some length. */
export function trackingPin(address: Pick<Address, 'lat' | 'lng'>): MapPoint {
  const point = pointFromLatLng(address.lat, address.lng);
  return { x: clamp(point.x, 0.42, 0.88), y: clamp(point.y, 0.55, 0.86) };
}

/** The two lanes on the drawn map that run its full height. */
const LANES = [109, 197];
/** The bike waits just clear of the store marker and stops just short of the pin, so it covers neither. */
const LEAVE_GAP = 16;
const ARRIVE_GAP = 20;

/**
 * The ride from the store to the pin: along the main road, down the nearest lane, then across to the door.
 * It takes `seconds` from leaving the store to pulling up outside.
 */
export function planTrackingRide(store: MapPoint, pin: MapPoint, seconds: number): RidePlan {
  const from = { x: store.x * MAP_CANVAS.width, y: store.y * MAP_CANVAS.height };
  const to = { x: pin.x * MAP_CANVAS.width, y: pin.y * MAP_CANVAS.height };
  const lane = LANES.reduce((best, x) => (Math.abs(x - to.x) < Math.abs(best - to.x) ? x : best));
  const route = buildRoute([from, { x: lane, y: from.y }, { x: lane, y: to.y }, to]);
  const start = Math.min(LEAVE_GAP, route.length * 0.15);
  return planRide(route, { duration: seconds, from: start, to: Math.max(start, route.length - Math.min(ARRIVE_GAP, route.length * 0.2)) });
}
