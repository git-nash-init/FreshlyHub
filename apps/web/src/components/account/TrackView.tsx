'use client';

import { ORDER_STATUS_LABEL, formatDateTime, getStore, isActiveOrder, type Order } from '@freshlyhub/core';
import { Button, ButtonLink, Card, Notice, Skeleton } from '@freshlyhub/ui-web';
import { useMemo } from 'react';
import { MAP_HOME, MAP_STORE, MapPreview, planMapRide } from './MapPreview';
import { OrderScaffold, OrderTimeline, RiderCard, canRate, getRider, useReorder } from './order-parts';
import { BackLink, HeaderSkeleton, useNow } from './shared';
import { STATUS_DETAIL, getTracking } from './tracking';

function DeliveryCode({ code }: { code: string }) {
  return (
    <Card as="section" className="p-4">
      <h2 className="text-title-md text-ink">Delivery code</h2>
      <p className="tabular mt-2 text-display-xl text-ink">
        <span className="sr-only">{code.split('').join(' ')}</span>
        <span aria-hidden="true" className="flex gap-2">
          {code.split('').map((digit, i) => (
            <span key={i} className="flex h-12 w-10 items-center justify-center rounded-sm bg-surface-soft">
              {digit}
            </span>
          ))}
        </span>
      </p>
      <p className="mt-2 text-body-sm text-muted">Give this code to your delivery partner once the order is in your hands. It confirms the handover, so do not share it before then.</p>
    </Card>
  );
}

function ActivePanel({ order, now }: { order: Order; now: number }) {
  const { minutesLeft } = getTracking(order, now);
  const rider = getRider(order);
  return (
    <>
      <section aria-label="Arrival time">
        <p className="text-caption text-muted">Arriving in</p>
        <p className="tabular text-eta text-ink">{minutesLeft} min</p>
        <p className="mt-1 text-body-sm text-body">{STATUS_DETAIL[order.status]}</p>
      </section>

      {rider && order.status === 'out_for_delivery' ? (
        <RiderCard order={order} rider={rider} contact />
      ) : (
        <Notice tone="info">A delivery partner is assigned when your order leaves the store. Their name and number will show here.</Notice>
      )}

      <DeliveryCode code={order.deliveryOtp} />

      <Card as="section" className="p-4">
        <h2 className="mb-4 text-title-md text-ink">Order status</h2>
        <OrderTimeline order={order} compact />
      </Card>

      <div className="flex flex-wrap gap-2">
        <ButtonLink href={`/order/${order.id}`} variant="secondary">
          Order details
        </ButtonLink>
        <ButtonLink href={`/account/support/new?orderId=${order.id}`} variant="ghost">
          Get help
        </ButtonLink>
      </div>
    </>
  );
}

function FinishedPanel({ order }: { order: Order }) {
  const reorder = useReorder();
  const delivered = order.status !== 'cancelled';
  return (
    <>
      <section aria-label="Order result">
        <p className="text-display-xl text-ink">{delivered ? 'Delivered' : 'Order cancelled'}</p>
        <p className="tabular mt-1 text-body-sm text-body">
          {delivered
            ? order.deliveredAt
              ? `Handed over on ${formatDateTime(order.deliveredAt)}.`
              : STATUS_DETAIL.delivered
            : order.cancelReason
              ? `Reason given: ${order.cancelReason}. There is nothing left to track.`
              : 'There is nothing left to track.'}
        </p>
      </section>

      {!delivered && order.payment.status === 'refunded' ? <Notice tone="success">The amount you paid is back in your FreshlyHub wallet.</Notice> : null}

      <div className="flex flex-col gap-2">
        {delivered && canRate(order) && !order.rating ? (
          <ButtonLink href={`/order/${order.id}/rate`} size="lg" block>
            Rate order
          </ButtonLink>
        ) : null}
        <Button variant="secondary" block onClick={() => reorder(order)}>
          Order again
        </Button>
        <ButtonLink href={`/order/${order.id}`} variant="ghost" block>
          Order details
        </ButtonLink>
      </div>

      <Card as="section" className="p-4">
        <h2 className="mb-4 text-title-md text-ink">Order status</h2>
        <OrderTimeline order={order} compact />
      </Card>
    </>
  );
}

function Track({ order }: { order: Order }) {
  const now = useNow(1000);
  const active = isActiveOrder(order.status);
  const store = getStore(order.storeId);
  const { riderProgress, ride } = active ? getTracking(order, now) : { riderProgress: undefined, ride: undefined };
  // Until the rider leaves, the plan only draws the route; 45 seconds is the length of a ride in the demo.
  const rideSeconds = ride?.seconds ?? 45;
  const plan = useMemo(() => planMapRide(MAP_STORE, MAP_HOME, rideSeconds), [rideSeconds]);
  const cancelled = order.status === 'cancelled';
  const mapLabel = cancelled
    ? 'Map preview of the delivery area. This order was cancelled.'
    : `Map preview of the route from ${store?.name ?? 'the store'} to ${order.address.area}.${riderProgress !== undefined ? ` Your delivery partner is about ${Math.round(riderProgress * 10) * 10} percent of the way.` : ''}`;

  return (
    <>
      <BackLink href={`/order/${order.id}`} label="Order details" />
      <h1 className="tabular mb-5 text-display-lg text-ink md:text-display-xl">Track order {order.number}</h1>

      {/* Status changes are read out once; the ticking ETA is left silent on purpose. */}
      <p className="sr-only" role="status" aria-live="polite">
        Order status: {ORDER_STATUS_LABEL[order.status]}
      </p>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <MapPreview
          store={MAP_STORE}
          pin={MAP_HOME}
          plan={plan}
          rideStartedAt={ride?.startedAt}
          route={!cancelled}
          label={mapLabel}
          className="aspect-[3/2] lg:sticky lg:top-[88px] lg:aspect-auto lg:h-[min(calc(100dvh-300px),560px)] lg:min-h-[420px]"
        />
        <div className="flex min-w-0 flex-col gap-4">{active ? <ActivePanel order={order} now={now} /> : <FinishedPanel order={order} />}</div>
      </div>
    </>
  );
}

function TrackSkeleton() {
  return (
    <div>
      <HeaderSkeleton />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Skeleton className="aspect-[3/2] w-full rounded-md lg:aspect-auto lg:h-[min(calc(100dvh-300px),560px)] lg:min-h-[420px]" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-24 w-48" />
          <Skeleton className="h-36 w-full rounded-md" />
          <Skeleton className="h-36 w-full rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function TrackView({ id }: { id: string }) {
  return (
    <OrderScaffold id={id} skeleton={<TrackSkeleton />}>
      {(order) => <Track order={order} />}
    </OrderScaffold>
  );
}
