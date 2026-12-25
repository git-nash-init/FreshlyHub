'use client';

import { DEFAULT_SETTINGS, ORDER_STATUS_LABEL, PAYMENT_LABELS, formatPrice, getStore, pluralize, useOrder } from '@freshlyhub/core';
import { Badge, ButtonLink, Card, EmptyState, KeyValue, Skeleton, useHydrated } from '@freshlyhub/ui-web';
import { CheckCircle, Receipt } from '@phosphor-icons/react';

export function OrderPlacedView({ id }: { id: string }) {
  const hydrated = useHydrated();
  const order = useOrder(id);

  if (!hydrated) {
    return (
      <div className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-4 px-4 py-12" aria-busy="true">
        <h1 className="sr-only">Order confirmation</h1>
        <Skeleton className="size-16 rounded-full" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-5 w-72" />
        <Skeleton className="mt-4 h-40 w-full rounded-md" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-[640px] px-4 py-10">
        <h1 className="sr-only">Order not found</h1>
        <EmptyState
          icon={<Receipt aria-hidden="true" />}
          title="We could not find that order"
          body="It may belong to another account, or the link may be incomplete. Your orders are listed on the orders page."
          action={
            <>
              <ButtonLink href="/orders">See your orders</ButtonLink>
              <ButtonLink href="/shop" variant="ghost">
                Keep shopping
              </ButtonLink>
            </>
          }
        />
      </div>
    );
  }

  const store = getStore(order.storeId);
  const points = Math.round(order.bill.itemTotal * DEFAULT_SETTINGS.pointsPerRupee);
  const scheduled = order.slot.type === 'scheduled';
  const live = order.status !== 'delivered' && order.status !== 'cancelled' && order.status !== 'refunded';
  const paid = order.payment.method !== 'cod';

  return (
    <div className="mx-auto w-full max-w-[640px] px-4 py-8 md:py-12">
      <div className="flex flex-col items-center text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-primary-tint text-primary">
          <CheckCircle className="size-9" weight="fill" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-display-xl text-ink">Order placed</h1>
        <p className="tabular mt-1 text-body-md text-body">
          Order {order.number}
          {store ? `, with ${store.name}` : ''}
        </p>
        {order.status !== 'placed' ? <Badge className="mt-2">{ORDER_STATUS_LABEL[order.status]}</Badge> : null}

        {live ? (
          <div className="mt-6">
            <p className="text-body-sm text-muted">{scheduled ? 'Arriving in your slot' : 'Arriving in about'}</p>
            {scheduled ? (
              <p className="tabular mt-1 text-display-lg text-ink">{order.slot.label}</p>
            ) : (
              <p className="tabular text-ink">
                <span className="text-eta">{order.etaMin}</span> <span className="text-display-md">min</span>
              </p>
            )}
          </div>
        ) : null}
      </div>

      {live ? (
        <Card as="section" className="mt-8 p-5 text-center">
          <h2 className="text-title-md text-ink">Your delivery code</h2>
          <p className="mt-3 flex justify-center gap-2" aria-label={`Delivery code ${order.deliveryOtp.split('').join(' ')}`}>
            {order.deliveryOtp.split('').map((digit, i) => (
              <span key={i} aria-hidden="true" className="tabular flex h-14 w-12 items-center justify-center rounded-md border border-border-strong text-display-lg text-ink">
                {digit}
              </span>
            ))}
          </p>
          <p className="mx-auto mt-3 max-w-sm text-body-sm text-muted">
            Tell this code to the delivery partner when your order arrives. It confirms the order reached you, so do not share it before then.
          </p>
        </Card>
      ) : null}

      <Card as="section" className="mt-4 px-5 py-3">
        <h2 className="sr-only">Order details</h2>
        <KeyValue label="Items" value={pluralize(order.items.reduce((n, item) => n + item.qty, 0), 'item')} />
        <KeyValue label="Delivering to" value={`${order.address.line1}, ${order.address.area}`} />
        <KeyValue
          label="Payment"
          value={paid ? `${formatPrice(order.bill.total)} paid, ${PAYMENT_LABELS[order.payment.method]}` : `${formatPrice(order.bill.total)} in cash on delivery`}
        />
        {order.bill.walletUsed > 0 ? <KeyValue label="Wallet balance used" value={formatPrice(order.bill.walletUsed)} /> : null}
        {points > 0 ? <KeyValue label="Points earned" value={`${points} points`} tone="success" /> : null}
      </Card>
      {points > 0 ? <p className="mt-2 text-center text-caption-sm text-muted">Points turn into wallet money. Every 100 points are worth {formatPrice(DEFAULT_SETTINGS.rupeesPerHundredPoints)}.</p> : null}

      <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        <ButtonLink href={`/order/${order.id}/track`} size="lg">
          Track order
        </ButtonLink>
        <ButtonLink href="/shop" size="lg" variant="secondary">
          Keep shopping
        </ButtonLink>
      </div>
    </div>
  );
}
