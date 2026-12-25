import {
  ORDER_FLOW, ORDER_STATUS_LABEL, SEED_RIDERS, formatDate, formatDateTime, formatPrice, formatTime, isActiveOrder, type Order, type OrderStatus,
  type RefundRequest, type Rider, type SubstitutionPreference, type VehicleType,
} from '@freshlyhub/core';
import type { BadgeProps, IconName, TimelineStep } from '@freshlyhub/ui-native';

export const STATUS_TONE: Record<OrderStatus, NonNullable<BadgeProps['tone']>> = {
  placed: 'info', confirmed: 'info', packing: 'info', out_for_delivery: 'success', delivered: 'neutral', cancelled: 'error', refunded: 'warning',
};

export const STATUS_ICON: Record<OrderStatus, IconName> = {
  placed: 'Receipt', confirmed: 'Storefront', packing: 'Package', out_for_delivery: 'Moped', delivered: 'CheckCircle', cancelled: 'XCircle', refunded: 'ArrowsClockwise',
};

export const SUBSTITUTION_LABEL: Record<SubstitutionPreference, string> = {
  best_match: 'Send the closest match',
  call_me: 'Call me first',
  refund: 'Leave it out and refund it',
};

const VEHICLE_LABEL: Record<VehicleType, string> = { bicycle: 'Bicycle', scooter: 'Scooter', motorbike: 'Motorbike', e_bike: 'E-bike' };

export const riderFor = (order: Order): Rider | undefined => SEED_RIDERS.find((r) => r.id === order.riderId);

/** "Scooter, AS 01 FQ 4821", or just the vehicle when it has no plate. */
export function vehicleText(rider: Rider): string {
  const plate = /^not applicable$/i.test(rider.vehicleNumber) ? '' : rider.vehicleNumber;
  return [VEHICLE_LABEL[rider.vehicle], plate].filter(Boolean).join(', ');
}

/** An order can be cancelled until it leaves the store. */
export const canCancel = (order: Order) => order.status === 'placed' || order.status === 'confirmed' || order.status === 'packing';

/** One sentence under the status: what is happening now, or how it ended. */
export function statusLine(order: Order): string {
  const rider = riderFor(order);
  switch (order.status) {
    case 'placed':
      return 'Waiting for the store to confirm your order.';
    case 'confirmed':
      return 'The store has your order and will start packing shortly.';
    case 'packing':
      return 'Your items are being picked and packed.';
    case 'out_for_delivery':
      return `${rider ? rider.name : 'Your delivery partner'} is bringing your order.`;
    case 'delivered':
      return order.deliveredAt ? `Delivered on ${formatDateTime(order.deliveredAt)}.` : 'Your order was delivered.';
    case 'cancelled':
      return order.cancelReason ? `Reason: ${order.cancelReason}.` : 'This order was cancelled.';
    case 'refunded':
      return order.refund ? `${formatPrice(order.refund.amount)} was refunded for this order.` : 'This order was refunded.';
  }
}

/** Steps for the kit's Timeline: what has happened with times, then what is still to come. */
export function buildTimeline(order: Order): TimelineStep[] {
  if (!isActiveOrder(order.status) && order.status !== 'delivered') {
    // Cancelled and refunded orders show only what actually happened.
    const seen = new Set<OrderStatus>();
    return order.timeline
      .filter((entry) => (seen.has(entry.status) ? false : (seen.add(entry.status), true)))
      .map((entry) => ({ title: ORDER_STATUS_LABEL[entry.status], detail: formatDateTime(entry.at), state: 'done' as const }));
  }
  const current = ORDER_FLOW.indexOf(order.status);
  return ORDER_FLOW.map((status, i) => {
    const at = order.timeline.find((entry) => entry.status === status)?.at;
    const reached = i <= current;
    return {
      title: ORDER_STATUS_LABEL[status],
      detail: reached && at ? formatTime(at) : i === current + 1 ? 'Up next' : undefined,
      state: i < current || (reached && status === 'delivered') ? ('done' as const) : i === current ? ('current' as const) : ('upcoming' as const),
    };
  });
}

// ---------- Money and payment wording ----------

export function paymentStatusText(order: Order): string {
  const { method, status } = order.payment;
  if (status === 'refunded') return 'Refunded to your wallet';
  if (status === 'failed') return 'Payment failed';
  if (status === 'paid') return 'Paid';
  if (order.status === 'cancelled') return 'Nothing was charged';
  return method === 'cod' ? 'Pay on delivery' : 'Payment pending';
}

export function billTotalLabel(order: Order): string {
  if (order.status === 'cancelled') return 'Order total';
  return order.payment.status === 'pending' ? 'To pay on delivery' : 'Total paid';
}

/** What cancelling returns to the wallet. Mirrors the order store: prepaid money and any wallet balance used. */
export function cancelRefundAmount(order: Order): number {
  return order.payment.method !== 'cod' ? order.bill.total + order.bill.walletUsed : order.bill.walletUsed;
}

// ---------- Refund requests ----------

/** From the refund policy: problems must be reported within a day of delivery. */
export const REFUND_WINDOW_HOURS = 24;

export function refundEligibility(order: Order, now: number = Date.now()): { ok: boolean; reason?: string } {
  if (order.refund) return { ok: false, reason: 'A refund request already exists for this order.' };
  if (order.status !== 'delivered') return { ok: false, reason: 'A refund can be requested once the order has been delivered.' };
  const deliveredAt = order.deliveredAt ?? order.timeline[order.timeline.length - 1]?.at ?? order.placedAt;
  if (now - new Date(deliveredAt).getTime() > REFUND_WINDOW_HOURS * 3600 * 1000) {
    return { ok: false, reason: `Refunds can be requested within ${REFUND_WINDOW_HOURS} hours of delivery. This order was delivered on ${formatDate(deliveredAt)}.` };
  }
  return { ok: true };
}

export const REFUND_STATUS: Record<RefundRequest['status'], { label: string; tone: NonNullable<BadgeProps['tone']>; detail: string }> = {
  requested: { label: 'Under review', tone: 'warning', detail: 'We are checking your request. Most are answered within an hour.' },
  approved: { label: 'Approved', tone: 'success', detail: 'Your refund is approved and on its way to your wallet.' },
  rejected: { label: 'Not approved', tone: 'error', detail: 'We could not approve this request. Contact support if you think that is wrong.' },
  refunded: { label: 'Refunded', tone: 'success', detail: 'The refund has been added to your wallet.' },
};

export const invoiceNumber = (order: Order) => `INV-${order.number.replace(/^FH-/, '')}`;
