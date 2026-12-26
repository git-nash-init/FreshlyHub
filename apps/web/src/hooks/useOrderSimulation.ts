'use client';

import { isActiveOrder, isSeedOrder, useOrderStore, type OrderStatus } from '@freshlyhub/core';
import { useEffect } from 'react';

/** How long an order stays in each status before the demo moves it on. */
const STEP_MS: Partial<Record<OrderStatus, number>> = { placed: 6000, confirmed: 12000, packing: 20000, out_for_delivery: 45000 };
/** Only orders placed in the app in the last while move by themselves; the sample orders stay put. */
const LIVE_WINDOW_MS = 20 * 60 * 1000;

/**
 * There is no backend yet, so this stands in for the store and the rider:
 * it walks freshly placed orders through confirmed, packing, on the way and delivered.
 */
export function useOrderSimulation() {
  useEffect(() => {
    const timer = setInterval(() => {
      const { orders, advance } = useOrderStore.getState();
      const now = Date.now();
      for (const order of orders) {
        if (!isActiveOrder(order.status)) continue;
        if (isSeedOrder(order.id) || now - new Date(order.placedAt).getTime() > LIVE_WINDOW_MS) continue;
        const last = order.timeline[order.timeline.length - 1];
        const wait = STEP_MS[order.status];
        if (last && wait && now - new Date(last.at).getTime() >= wait) advance(order.id);
      }
    }, 2000);
    return () => clearInterval(timer);
  }, []);
}
