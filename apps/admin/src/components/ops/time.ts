'use client';

import { isActiveOrder, type Order } from '@freshlyhub/core';
import { useEffect, useState, useSyncExternalStore } from 'react';

/** The current time, refreshed on a timer so elapsed times on screen keep moving. */
export function useNow(intervalMs = 30000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}

/** "8 min", "1 h 05 min", "3 days" */
export function formatElapsed(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60000));
  if (min < 60) return `${min} min`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} h ${String(min % 60).padStart(2, '0')} min`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

/** Minutes past the promised time before an order in flight is flagged as late. */
export const LATE_GRACE_MIN = 5;

export const elapsedMs = (order: Order, now: number) => Math.max(0, now - Date.parse(order.placedAt));
export const isLate = (order: Order, now: number) => isActiveOrder(order.status) && elapsedMs(order, now) > (order.etaMin + LATE_GRACE_MIN) * 60000;
/** Confirmed or being packed with nobody assigned to carry it. */
export const needsRider = (order: Order) => isActiveOrder(order.status) && !order.riderId;

const QUERY = '(prefers-reduced-motion: reduce)';
function subscribeMotion(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** True when the person has asked their device for less motion. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(QUERY).matches, () => false);
}
