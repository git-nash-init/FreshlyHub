'use client';

import { formatDateTime, formatPrice, isActiveOrder, pluralize, useOrderStore, type Order } from '@freshlyhub/core';
import { Button, ButtonLink, Card, EmptyState, Tabs } from '@freshlyhub/ui-web';
import { Package, Receipt } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState } from 'react';
import { RequireAccount } from './RequireAccount';
import { ItemThumbs, OrderStatusBadge, canRate, useReorder } from './order-parts';
import { DataGate, HeaderSkeleton, ListSkeleton, PageContainer, PageHeader } from './shared';

type Tab = 'active' | 'past';

function OrderCard({ order }: { order: Order }) {
  const reorder = useReorder();
  const active = isActiveOrder(order.status);
  const names = order.items.slice(0, 2).map((i) => i.name).join(', ');
  const rest = order.items.length - 2;
  return (
    <Card as="li" className="p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="tabular text-title-md text-ink">
            <Link href={`/order/${order.id}`} className="hover:underline">
              Order {order.number}
            </Link>
          </h2>
          <p className="tabular mt-0.5 text-caption-sm text-muted">Placed {formatDateTime(order.placedAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ItemThumbs items={order.items} max={3} />
          <div className="min-w-0">
            <p className="truncate text-body-sm text-body">
              {names}
              {rest > 0 ? ` and ${rest} more` : ''}
            </p>
            <p className="tabular mt-0.5 text-caption-sm text-muted">
              {pluralize(order.bill.itemCount, 'item')}, {formatPrice(order.bill.total + order.bill.walletUsed)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-hairline-soft pt-3">
        {active ? (
          <ButtonLink href={`/order/${order.id}/track`}>Track order</ButtonLink>
        ) : (
          <Button variant="secondary" onClick={() => reorder(order)}>
            Order again
          </Button>
        )}
        {canRate(order) && !order.rating ? (
          <ButtonLink href={`/order/${order.id}/rate`} variant="ghost">
            Rate order
          </ButtonLink>
        ) : null}
        <ButtonLink href={`/order/${order.id}`} variant="ghost">
          View details
        </ButtonLink>
      </div>
    </Card>
  );
}

function OrdersList() {
  const orders = useOrderStore((s) => s.orders);
  const active = orders.filter((o) => isActiveOrder(o.status));
  const past = orders.filter((o) => !isActiveOrder(o.status));
  // Open on whichever tab has something to show, until the customer picks one.
  const [chosen, setChosen] = useState<Tab | null>(null);
  const tab: Tab = chosen ?? (active.length > 0 || past.length === 0 ? 'active' : 'past');
  const list = tab === 'active' ? active : past;

  return (
    <>
      <PageHeader title="Your orders" description="Track what is on the way and reorder what you liked." />
      <Tabs<Tab>
        label="Orders"
        value={tab}
        onChange={setChosen}
        items={[
          { value: 'active', label: 'Active', count: active.length },
          { value: 'past', label: 'Past', count: past.length },
        ]}
      />
      <div role="tabpanel" aria-label={tab === 'active' ? 'Active orders' : 'Past orders'} className="mt-5">
        {list.length === 0 ? (
          tab === 'active' ? (
            <EmptyState icon={<Package />} title="Nothing on the way" body={past.length > 0 ? 'Your delivered and cancelled orders are under Past.' : 'When you place an order, you can follow it here from the store to your door.'} action={<ButtonLink href="/shop">Start shopping</ButtonLink>} />
          ) : (
            <EmptyState icon={<Receipt />} title="No past orders yet" body="Orders move here once they are delivered or cancelled." action={<ButtonLink href="/shop">Browse the shop</ButtonLink>} />
          )
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {list.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function Skeleton() {
  return (
    <>
      <HeaderSkeleton />
      <div className="grid gap-4 lg:grid-cols-2">
        <ListSkeleton rows={2} rowClassName="h-44" />
        <ListSkeleton rows={2} rowClassName="h-44" />
      </div>
    </>
  );
}

export function OrdersView() {
  return (
    <PageContainer>
      <RequireAccount fallback={<Skeleton />} what="your orders">
        <DataGate skeleton={<Skeleton />}>
          <OrdersList />
        </DataGate>
      </RequireAccount>
    </PageContainer>
  );
}
