'use client';

import { ORDER_STATUS_LABEL, formatDateTime, getStore, isActiveOrder, type Order, type SubstitutionPreference } from '@freshlyhub/core';
import { Button, ButtonLink, Card, KeyValue } from '@freshlyhub/ui-web';
import { ArrowCounterClockwise, Headset, MapPin, Receipt, Star, XCircle } from '@phosphor-icons/react';
import { BillLines, OrderItemRow, OrderScaffold, OrderStatusBadge, OrderTimeline, RefundStatusCard, RiderCard, canCancel, canRate, canRequestRefund, formatAddress, getRider, paymentLine, useReorder } from './order-parts';
import { BackLink, SectionTitle, useNow } from './shared';
import { STATUS_DETAIL, getTracking } from './tracking';

const SUBSTITUTION_LABEL: Record<SubstitutionPreference, string> = {
  best_match: 'Send the closest match',
  call_me: 'Call me before replacing',
  refund: 'Refund the item',
};

function StatusHeadline({ order }: { order: Order }) {
  const now = useNow(1000);
  if (isActiveOrder(order.status)) {
    const { minutesLeft } = getTracking(order, now);
    return (
      <>
        <p className="tabular text-display-md text-ink">Arriving in about {minutesLeft} min</p>
        <p className="mt-1 text-body-sm text-muted">{STATUS_DETAIL[order.status]}</p>
      </>
    );
  }
  const headline = order.status === 'delivered' && order.deliveredAt ? `Delivered on ${formatDateTime(order.deliveredAt)}` : ORDER_STATUS_LABEL[order.status];
  const detail = order.status === 'cancelled' ? (order.cancelReason ? `Reason given: ${order.cancelReason}.` : STATUS_DETAIL.cancelled) : order.status === 'refunded' ? 'The refund for this order has been paid.' : STATUS_DETAIL[order.status];
  return (
    <>
      <p className="tabular text-display-md text-ink">{headline}</p>
      <p className="mt-1 text-body-sm text-muted">{detail}</p>
    </>
  );
}

function Actions({ order }: { order: Order }) {
  const reorder = useReorder();
  const active = isActiveOrder(order.status);
  return (
    <div className="flex flex-col gap-2">
      {active ? (
        <ButtonLink href={`/order/${order.id}/track`} size="lg" block icon={<MapPin className="size-5" aria-hidden="true" />}>
          Track order
        </ButtonLink>
      ) : (
        <Button size="lg" block onClick={() => reorder(order)} icon={<ArrowCounterClockwise className="size-5" aria-hidden="true" />}>
          Order again
        </Button>
      )}
      {canRate(order) ? (
        <ButtonLink href={`/order/${order.id}/rate`} variant="secondary" block icon={<Star className="size-4" aria-hidden="true" />}>
          {order.rating ? 'Change your rating' : 'Rate order'}
        </ButtonLink>
      ) : null}
      {canRequestRefund(order) ? (
        <ButtonLink href={`/order/${order.id}/refund`} variant="secondary" block>
          Request a refund
        </ButtonLink>
      ) : null}
      {order.status !== 'cancelled' ? (
        <ButtonLink href={`/order/${order.id}/invoice`} variant="ghost" block icon={<Receipt className="size-4" aria-hidden="true" />}>
          Invoice
        </ButtonLink>
      ) : null}
      <ButtonLink href={`/account/support/new?orderId=${order.id}`} variant="ghost" block icon={<Headset className="size-4" aria-hidden="true" />}>
        Get help
      </ButtonLink>
      {canCancel(order) ? (
        <ButtonLink href={`/order/${order.id}/cancel`} variant="danger" block icon={<XCircle className="size-4" aria-hidden="true" />}>
          Cancel order
        </ButtonLink>
      ) : active ? (
        <p className="px-1 pt-1 text-caption-sm text-muted">This order has left the store, so it can no longer be cancelled here. Use Get help if something is wrong.</p>
      ) : null}
    </div>
  );
}

function Detail({ order }: { order: Order }) {
  const rider = getRider(order);
  const store = getStore(order.storeId);
  const showRider = rider && (order.status === 'out_for_delivery' || order.status === 'delivered');
  return (
    <>
      <BackLink href="/orders" label="Your orders" />
      <header className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="tabular text-display-lg text-ink md:text-display-xl">Order {order.number}</h1>
        <OrderStatusBadge status={order.status} />
        <p className="tabular w-full text-body-sm text-muted">
          Placed {formatDateTime(order.placedAt)}
          {store ? ` from ${store.name}` : ''}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <Card as="section" className="p-4 md:p-5">
            <StatusHeadline order={order} />
            <div className="mt-5 border-t border-hairline-soft pt-5">
              <OrderTimeline order={order} />
            </div>
          </Card>

          {showRider ? <RiderCard order={order} rider={rider} contact={order.status === 'out_for_delivery'} /> : null}

          {order.refund ? <RefundStatusCard refund={order.refund} /> : null}

          {order.rating ? (
            <Card as="section" className="p-4">
              <h2 className="text-title-md text-ink">Your rating</h2>
              <p className="mt-1 text-body-sm text-body">
                Order {order.rating.items} out of 5, delivery {order.rating.delivery} out of 5.
              </p>
              {order.rating.comment ? <p className="mt-2 rounded-sm bg-surface-soft px-3 py-2 text-body-sm text-body">{order.rating.comment}</p> : null}
            </Card>
          ) : null}

          <Card as="section" className="p-4 md:p-5">
            <SectionTitle>Items</SectionTitle>
            <ul className="mt-1 divide-y divide-hairline-soft">
              {order.items.map((item) => (
                <li key={`${item.productId}-${item.variantId}`}>
                  <OrderItemRow item={item} />
                </li>
              ))}
            </ul>
          </Card>

          <Card as="section" className="p-4 md:p-5">
            <SectionTitle>Delivery</SectionTitle>
            <dl className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-caption text-muted">Deliver to</dt>
                <dd className="mt-1 text-body-sm text-ink">
                  <span className="block font-semibold">{order.address.name}</span>
                  {formatAddress(order.address)}
                </dd>
              </div>
              <div>
                <dt className="text-caption text-muted">Delivery slot</dt>
                <dd className="mt-1 text-body-sm text-ink">{order.slot.startsAt ? `${order.slot.label}, ${formatDateTime(order.slot.startsAt)}` : order.slot.label}</dd>
              </div>
              <div>
                <dt className="text-caption text-muted">Instructions</dt>
                <dd className="mt-1 text-body-sm text-ink">{order.instructions.length > 0 ? order.instructions.join(', ') : 'None given'}</dd>
              </div>
              <div>
                <dt className="text-caption text-muted">If an item is out of stock</dt>
                <dd className="mt-1 text-body-sm text-ink">{SUBSTITUTION_LABEL[order.substitution]}</dd>
              </div>
              {order.note ? (
                <div className="sm:col-span-2">
                  <dt className="text-caption text-muted">Note for the store</dt>
                  <dd className="mt-1 text-body-sm text-ink">{order.note}</dd>
                </div>
              ) : null}
            </dl>
          </Card>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-[88px]" aria-label="Bill and actions">
          <Card as="section" className="p-4 md:p-5">
            <SectionTitle>Bill</SectionTitle>
            <div className="mt-2">
              <BillLines order={order} />
            </div>
            <div className="mt-3 border-t border-hairline-soft pt-2">
              <KeyValue label="Payment" value={paymentLine(order)} />
              {order.payment.reference ? <KeyValue label="Reference" value={order.payment.reference} tone="muted" /> : null}
            </div>
          </Card>
          <Actions order={order} />
        </aside>
      </div>
    </>
  );
}

export function OrderDetailView({ id }: { id: string }) {
  return <OrderScaffold id={id}>{(order) => <Detail order={order} />}</OrderScaffold>;
}
