'use client';

import {
  ORDER_FLOW, ORDER_STATUS_LABEL, PAYMENT_LABELS, SEED_RIDERS, formatDateTime, formatPrice, formatTime, getProduct, isActiveOrder, pluralize,
  useChatStore, useOrder, useOrderStore, type Address, type Bill, type Order, type OrderItem, type OrderStatus, type RefundRequest, type Rider,
} from '@freshlyhub/core';
import { Avatar, Badge, Button, Card, KeyValue, Photo, Skeleton, buttonClass, cn, useToast } from '@freshlyhub/ui-web';
import { ChatCircleText, Check, Phone, Star, X } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { RequireAccount } from './RequireAccount';
import { DataGate, HeaderSkeleton, NotFoundState, PageContainer } from './shared';

// ---------- Small helpers ----------

const STATUS_TONE: Record<OrderStatus, 'dark' | 'success' | 'error' | 'info'> = {
  placed: 'dark',
  confirmed: 'dark',
  packing: 'dark',
  out_for_delivery: 'dark',
  delivered: 'success',
  cancelled: 'error',
  refunded: 'info',
};

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <Badge tone={STATUS_TONE[status]} className={className}>
      {ORDER_STATUS_LABEL[status]}
    </Badge>
  );
}

export const canCancel = (order: Order) => order.status === 'placed' || order.status === 'confirmed' || order.status === 'packing';
export const canRequestRefund = (order: Order) => order.status === 'delivered' && !order.refund;
export const canRate = (order: Order) => order.status === 'delivered' || order.status === 'refunded';
export const getRider = (order: Order): Rider | undefined => SEED_RIDERS.find((r) => r.id === order.riderId);

export function formatAddress(a: Address): string {
  return [a.line1, a.line2, a.landmark, a.area, `${a.city} ${a.pincode}`].filter(Boolean).join(', ');
}

/** What the customer is told about the money on this order. */
export function paymentLine(order: Order): string {
  const method = PAYMENT_LABELS[order.payment.method];
  if (order.payment.status === 'refunded') return `${method}, refunded`;
  if (order.payment.status === 'pending') return order.payment.method === 'cod' ? `${method}, pay ${formatPrice(order.bill.total)} at the door` : `${method}, payment pending`;
  if (order.payment.status === 'failed') return `${method}, payment failed`;
  return `${method}, paid`;
}

// ---------- Items ----------

export function ItemThumbs({ items, max = 4 }: { items: OrderItem[]; max?: number }) {
  const shown = items.slice(0, max);
  const more = items.length - shown.length;
  return (
    <div className="flex items-center gap-1.5" aria-hidden="true">
      {shown.map((item) => (
        <Photo key={`${item.productId}-${item.variantId}`} imageKey={item.image} alt="" categoryId={getProduct(item.productId)?.categoryId} className="size-12 shrink-0 rounded-sm" />
      ))}
      {more > 0 ? <span className="tabular flex size-12 shrink-0 items-center justify-center rounded-sm bg-surface-strong text-caption text-body">+{more}</span> : null}
    </div>
  );
}

export function OrderItemRow({ item, trailing }: { item: OrderItem; trailing?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <Photo imageKey={item.image} alt="" categoryId={getProduct(item.productId)?.categoryId} className="size-14 shrink-0 rounded-sm" />
      <div className="min-w-0 flex-1">
        <p className="text-title-sm text-ink">{item.name}</p>
        <p className="mt-0.5 text-caption-sm text-muted">
          {item.variantLabel}, quantity {item.qty}
        </p>
      </div>
      {trailing ?? <span className="tabular text-title-sm text-ink">{formatPrice(item.price * item.qty)}</span>}
    </div>
  );
}

// ---------- Bill ----------

export function BillLines({ order }: { order: Order }) {
  const bill: Bill = order.bill;
  const pendingCash = order.payment.method === 'cod' && order.payment.status === 'pending';
  return (
    <div>
      <KeyValue label={`Item total (${pluralize(bill.itemCount, 'item')})`} value={formatPrice(bill.itemTotal)} />
      {bill.couponDiscount > 0 ? <KeyValue label={order.couponCode ? `Coupon ${order.couponCode}` : 'Coupon discount'} value={`\u2212${formatPrice(bill.couponDiscount)}`} tone="success" /> : null}
      <KeyValue label="Delivery fee" value={bill.deliveryFeeWaived ? 'Free' : formatPrice(bill.deliveryFee)} tone={bill.deliveryFeeWaived ? 'success' : undefined} />
      <KeyValue label="Handling fee" value={formatPrice(bill.handlingFee)} />
      {bill.smallCartFee > 0 ? <KeyValue label="Small cart fee" value={formatPrice(bill.smallCartFee)} /> : null}
      {bill.tip > 0 ? <KeyValue label="Tip for delivery partner" value={formatPrice(bill.tip)} /> : null}
      {bill.walletUsed > 0 ? <KeyValue label="Paid from wallet" value={`\u2212${formatPrice(bill.walletUsed)}`} /> : null}
      <div className="my-2 border-t border-hairline" />
      <KeyValue bold label={pendingCash ? 'To pay at the door' : order.status === 'cancelled' ? 'Order total' : 'Total paid'} value={formatPrice(bill.total)} />
      {bill.totalSavings > 0 ? <p className="mt-2 rounded-sm bg-primary-tint px-3 py-2 text-caption text-primary">You saved {formatPrice(bill.totalSavings)} on this order.</p> : null}
    </div>
  );
}

// ---------- Timeline ----------

interface Step {
  status: OrderStatus;
  at?: string;
  state: 'done' | 'current' | 'upcoming' | 'stopped';
}

function buildSteps(order: Order): Step[] {
  const active = isActiveOrder(order.status);
  const steps: Step[] = order.timeline.map((t, i) => ({
    status: t.status,
    at: t.at,
    state: t.status === 'cancelled' ? 'stopped' : active && i === order.timeline.length - 1 ? 'current' : 'done',
  }));
  if (active) {
    const reached = new Set(order.timeline.map((t) => t.status));
    for (const status of ORDER_FLOW) if (!reached.has(status)) steps.push({ status, state: 'upcoming' });
  }
  return steps;
}

const STEP_STATE_TEXT: Record<Step['state'], string> = { done: 'Done', current: 'In progress', upcoming: 'Not yet', stopped: 'Stopped here' };

/** Vertical steps: completed ones are filled dots on a solid line, upcoming ones are rings on a dashed line. */
export function OrderTimeline({ order, compact }: { order: Order; compact?: boolean }) {
  const steps = buildSteps(order);
  return (
    <ol className="flex flex-col">
      {steps.map((step, i) => {
        const next = steps[i + 1];
        const upcoming = step.state === 'upcoming';
        return (
          <li key={`${step.status}-${i}`} aria-current={step.state === 'current' ? 'step' : undefined} className="relative flex gap-3 pb-5 last:pb-0">
            {next ? <span aria-hidden="true" className={cn('absolute bottom-0 left-[11px] top-6 w-0 border-l-2', next.state === 'upcoming' ? 'border-dashed border-hairline' : 'border-primary')} /> : null}
            <span
              aria-hidden="true"
              className={cn(
                'relative mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full',
                step.state === 'done' && 'bg-primary text-on-primary',
                step.state === 'current' && 'bg-primary text-on-primary ring-4 ring-primary-tint',
                step.state === 'stopped' && 'bg-error text-canvas',
                upcoming && 'border-2 border-hairline bg-canvas',
              )}
            >
              {step.state === 'stopped' ? <X weight="bold" className="size-3.5" /> : step.state === 'done' ? <Check weight="bold" className="size-3.5" /> : step.state === 'current' ? <span className="size-2 rounded-full bg-on-primary" /> : null}
            </span>
            <div className="min-w-0 flex-1">
              <p className={cn(step.state === 'current' ? 'text-title-md' : 'text-title-sm', upcoming ? 'text-muted' : 'text-ink')}>
                {ORDER_STATUS_LABEL[step.status]}
                <span className="sr-only">: {STEP_STATE_TEXT[step.state]}</span>
              </p>
              {step.at ? <p className="tabular mt-0.5 text-caption-sm text-muted">{compact ? formatTime(step.at) : formatDateTime(step.at)}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// ---------- Rider ----------

const VEHICLE_LABEL: Record<Rider['vehicle'], string> = { bicycle: 'Bicycle', scooter: 'Scooter', motorbike: 'Motorbike', e_bike: 'E-bike' };

/** Opens the chat with this order's delivery partner, creating the conversation the first time. */
export function useRiderChat(order: Order | undefined) {
  const router = useRouter();
  return () => {
    const rider = order ? getRider(order) : undefined;
    if (!order || !rider) return;
    const chat = useChatStore.getState();
    const existing = chat.threads.find((t) => t.with === 'rider' && t.orderId === order.id);
    const threadId = existing?.id ?? chat.open({ id: `chat-rider-${order.id}`, with: 'rider', title: rider.name, subtitle: `Delivery partner, order ${order.number}`, orderId: order.id });
    router.push(`/account/messages/${threadId}`);
  };
}

export function RiderCard({ order, rider, contact, className }: { order: Order; rider: Rider; contact?: boolean; className?: string }) {
  const openChat = useRiderChat(order);
  const hasVehicleNumber = rider.vehicle !== 'bicycle';
  return (
    <Card className={cn('p-4', className)}>
      <div className="flex items-center gap-3">
        <Avatar name={rider.name} color={rider.avatarColor} size={48} />
        <div className="min-w-0 flex-1">
          <p className="text-caption-sm text-muted">Delivery partner</p>
          <p className="text-title-md text-ink">{rider.name}</p>
          <p className="mt-0.5 text-caption-sm text-muted">
            {VEHICLE_LABEL[rider.vehicle]}
            {hasVehicleNumber ? `, ${rider.vehicleNumber}` : ''}
          </p>
        </div>
        {rider.rating > 0 ? (
          <span className="tabular inline-flex items-center gap-1 text-title-sm text-ink" aria-label={`Rated ${rider.rating.toFixed(1)} out of 5`}>
            <Star weight="fill" className="size-4" aria-hidden="true" />
            {rider.rating.toFixed(1)}
          </span>
        ) : null}
      </div>
      {contact ? (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a href={`tel:+91${rider.phone}`} className={buttonClass('secondary', 'md')}>
            <Phone className="size-4" aria-hidden="true" />
            Call
          </a>
          <Button variant="secondary" onClick={openChat} icon={<ChatCircleText className="size-4" aria-hidden="true" />}>
            Chat
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

// ---------- Refund ----------

const REFUND_STATUS: Record<RefundRequest['status'], { label: string; tone: 'warning' | 'success' | 'error' | 'info'; detail: string }> = {
  requested: { label: 'Under review', tone: 'warning', detail: 'We are checking your request. You will get a notification when it is decided.' },
  approved: { label: 'Approved', tone: 'success', detail: 'Your refund is approved and on its way to your wallet.' },
  rejected: { label: 'Not approved', tone: 'error', detail: 'We could not approve this request. Reply on a support request if you think this is wrong.' },
  refunded: { label: 'Refunded', tone: 'info', detail: 'The money is back in your FreshlyHub wallet.' },
};

export function RefundStatusCard({ refund, className }: { refund: RefundRequest; className?: string }) {
  const meta = REFUND_STATUS[refund.status];
  return (
    <Card as="section" className={cn('p-4', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-title-md text-ink">Refund request</h2>
        <Badge tone={meta.tone}>{meta.label}</Badge>
      </div>
      <p className="mt-2 text-body-sm text-body">{refund.resolutionNote ?? meta.detail}</p>
      <div className="mt-3 border-t border-hairline-soft pt-2">
        <KeyValue label="Amount" value={formatPrice(refund.amount)} />
        <KeyValue label="Reason" value={refund.reason} />
        <KeyValue label="Requested" value={formatDateTime(refund.requestedAt)} />
        {refund.photos.length > 0 ? <KeyValue label="Photos" value={pluralize(refund.photos.length, 'photo')} /> : null}
      </div>
      {refund.note ? <p className="mt-2 rounded-sm bg-surface-soft px-3 py-2 text-body-sm text-body">{refund.note}</p> : null}
    </Card>
  );
}

// ---------- Actions ----------

/** "Order again": puts an old order's items in the cart and says what happened. */
export function useReorder() {
  const toast = useToast();
  const router = useRouter();
  return (order: Order) => {
    const skipped = useOrderStore.getState().reorder(order.id);
    const added = order.items.length - skipped;
    if (added === 0) {
      toast('None of these items are in stock right now. Nothing was added to your cart.', { tone: 'error' });
      return;
    }
    const message = skipped === 0 ? `${pluralize(added, 'item')} from ${order.number} added to your cart.` : `${pluralize(added, 'item')} added to your cart. ${skipped} out of stock and left out.`;
    toast(message, { tone: 'success', action: { label: 'View cart', onPress: () => router.push('/cart') } });
  };
}

// ---------- Page scaffold ----------

export function OrderSkeleton() {
  return (
    <div>
      <HeaderSkeleton />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-44 w-full rounded-md" />
          <Skeleton className="h-64 w-full rounded-md" />
        </div>
        <Skeleton className="h-72 w-full rounded-md" />
      </div>
    </div>
  );
}

/**
 * Shared frame for every /order/[id] page: sign-in gate, loading and error states, and the not-found
 * state for an id that is not on this account. The page body receives the order.
 */
export function OrderScaffold({ id, children, narrow, skeleton }: { id: string; children: (order: Order) => ReactNode; narrow?: boolean; skeleton?: ReactNode }) {
  const order = useOrder(id);
  return (
    <PageContainer narrow={narrow}>
      <RequireAccount fallback={skeleton ?? <OrderSkeleton />} what="this order">
        <DataGate skeleton={skeleton ?? <OrderSkeleton />}>
          {order ? children(order) : <NotFoundState title="We could not find this order" body="The link may be wrong, or the order belongs to a different account. Your orders are all listed on the orders page." href="/orders" action="See your orders" />}
        </DataGate>
      </RequireAccount>
    </PageContainer>
  );
}
