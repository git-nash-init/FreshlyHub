import type { Address } from '@freshlyhub/core';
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
