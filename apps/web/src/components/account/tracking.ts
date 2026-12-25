import { ORDER_FLOW, type Order, type OrderStatus } from '@freshlyhub/core';

/**
 * Timings of the demo order simulation the shop layout runs (see apps/customer useOrderSimulation):
 * how long a freshly placed order stays in each status before it moves on by itself.
 */
const STEP_MS: Record<string, number> = { placed: 6000, confirmed: 12000, packing: 20000, out_for_delivery: 45000 };
const TOTAL_MS = 83000;
/** Only orders placed in the last while are moved by the simulation; older ones stay in their status. */
const LIVE_WINDOW_MS = 20 * 60 * 1000;
/** Share of the promised time still ahead when a status begins, for orders the simulation is not moving. */
const REMAINING_SHARE: Record<string, number> = { placed: 1, confirmed: 0.9, packing: 0.75, out_for_delivery: 0.55 };

export interface Tracking {
  /** Whole minutes until arrival, never below 1 while the order is active. */
  minutesLeft: number;
  /** 0 to 1 along the route once the rider has left the store. */
  riderProgress: number | undefined;
}

/** ETA and rider position for an active order, from the time since its last status change. */
export function getTracking(order: Order, now: number): Tracking {
  const last = order.timeline[order.timeline.length - 1];
  const sinceLast = Math.max(0, now - new Date(last?.at ?? order.placedAt).getTime());
  const onTheWay = order.status === 'out_for_delivery';
  const live = now - new Date(order.placedAt).getTime() <= LIVE_WINDOW_MS;

  if (live) {
    const index = ORDER_FLOW.indexOf(order.status);
    const done = ORDER_FLOW.slice(0, Math.max(0, index)).reduce((sum, s) => sum + (STEP_MS[s] ?? 0), 0);
    const current = Math.min(sinceLast, STEP_MS[order.status] ?? 0);
    const progress = Math.min(1, (done + current) / TOTAL_MS);
    return {
      minutesLeft: Math.max(1, Math.ceil(order.etaMin * (1 - progress))),
      riderProgress: onTheWay ? Math.min(0.97, sinceLast / STEP_MS.out_for_delivery) : undefined,
    };
  }

  const share = REMAINING_SHARE[order.status] ?? 1;
  if (!onTheWay) return { minutesLeft: Math.max(1, Math.ceil(order.etaMin * share)), riderProgress: undefined };
  const tripMin = Math.max(1, order.etaMin * share);
  const elapsedMin = sinceLast / 60000;
  return {
    minutesLeft: Math.max(1, Math.ceil(tripMin - elapsedMin)),
    riderProgress: Math.min(0.92, elapsedMin / tripMin),
  };
}

/** One line under the ETA saying what is happening now. */
export const STATUS_DETAIL: Record<OrderStatus, string> = {
  placed: 'Waiting for the store to confirm your order.',
  confirmed: 'The store has your order and will start packing shortly.',
  packing: 'Your items are being picked and packed.',
  out_for_delivery: 'Your delivery partner has left the store.',
  delivered: 'Your order was handed over.',
  cancelled: 'This order was cancelled.',
  refunded: 'This order was refunded.',
};
