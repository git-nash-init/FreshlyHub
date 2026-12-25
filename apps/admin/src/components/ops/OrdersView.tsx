'use client';

import { formatDateTime, formatPhone, formatPrice, pluralize, useAdminStore, type Order } from '@freshlyhub/core';
import { Badge, Tabs } from '@freshlyhub/ui-web';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DataTable, FilterSelect, PageHeader, Panel, type Column } from '@/components/kit';
import { ORDER_TABS, OrderStatusBadge, PAYMENT_SHORT, PaymentStatusBadge, type OrderTab } from './status';
import { isLate, needsRider, useNow } from './time';
import { ActiveFilterNote } from './ui';

export type OrderAttention = 'unassigned' | 'late';

const ATTENTION_NOTE: Record<OrderAttention, string> = {
  unassigned: 'Showing orders in flight that have no rider assigned.',
  late: 'Showing orders that are past their promised time and still in flight.',
};

function itemSummary(order: Order): string {
  const [first, ...rest] = order.items;
  if (!first) return 'No items';
  return rest.length ? `${first.name} and ${rest.length} more` : first.name;
}

export function OrdersView({ initialTab = 'all', attention }: { initialTab?: OrderTab; attention?: OrderAttention }) {
  const orders = useAdminStore((s) => s.orders);
  const riders = useAdminStore((s) => s.riders);
  const stores = useAdminStore((s) => s.stores);
  const router = useRouter();
  const now = useNow(60000);
  const [tab, setTab] = useState<OrderTab>(initialTab);
  const [storeId, setStoreId] = useState('all');

  const scoped = orders.filter((o) => (storeId === 'all' || o.storeId === storeId) && (attention === 'unassigned' ? needsRider(o) : attention === 'late' ? isLate(o, now) : true));
  const statuses = ORDER_TABS.find((t) => t.value === tab)?.statuses ?? [];
  const rows = scoped.filter((o) => statuses.includes(o.status));
  const riderName = (id?: string) => riders.find((r) => r.id === id)?.name;

  const columns: Column<Order>[] = [
    { key: 'number', header: 'Order', cell: (o) => <span className="whitespace-nowrap">{o.number}</span>, sortValue: (o) => o.number },
    {
      key: 'customer',
      header: 'Customer',
      sortValue: (o) => o.customerName,
      cell: (o) => (
        <span className="block min-w-0">
          <span className="block max-w-[12rem] truncate text-ink">{o.customerName}</span>
          <span className="tabular block text-caption-sm text-muted">{formatPhone(o.customerPhone)}</span>
        </span>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      hideBelow: 'lg',
      cell: (o) => (
        <span className="block min-w-0">
          <span className="block">{pluralize(o.bill.itemCount, 'item')}</span>
          <span className="block max-w-[13rem] truncate text-caption-sm text-muted">{itemSummary(o)}</span>
        </span>
      ),
    },
    { key: 'total', header: 'Total', align: 'right', sortValue: (o) => o.bill.total, cell: (o) => formatPrice(o.bill.total) },
    {
      key: 'payment',
      header: 'Payment',
      hideBelow: 'lg',
      cell: (o) => (
        <span className="flex flex-col items-start gap-1">
          <span>{PAYMENT_SHORT[o.payment.method]}</span>
          <PaymentStatusBadge status={o.payment.status} />
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (o) => o.status,
      cell: (o) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <OrderStatusBadge status={o.status} />
          {isLate(o, now) ? <Badge tone="error">Late</Badge> : null}
        </span>
      ),
    },
    { key: 'placed', header: 'Placed', sortValue: (o) => Date.parse(o.placedAt), cell: (o) => <span className="tabular whitespace-nowrap">{formatDateTime(o.placedAt)}</span> },
    { key: 'rider', header: 'Rider', hideBelow: 'md', cell: (o) => riderName(o.riderId) ?? <span className="text-muted">Unassigned</span> },
  ];

  return (
    <>
      <PageHeader title="Orders" description="Every order across the hubs and partner stores. Open one to move it along, assign a rider or handle a refund." />
      {attention ? <ActiveFilterNote onClear={() => router.replace('/orders')}>{ATTENTION_NOTE[attention]}</ActiveFilterNote> : null}
      <Panel flush>
        <Tabs label="Filter orders by status" value={tab} onChange={setTab} className="px-5" items={ORDER_TABS.map((t) => ({ value: t.value, label: t.label, count: scoped.filter((o) => t.statuses.includes(o.status)).length }))} />
        <DataTable
          label="Orders"
          rows={rows}
          columns={columns}
          rowKey={(o) => o.id}
          rowHref={(o) => `/orders/${o.id}`}
          searchText={(o) => `${o.number} ${o.customerName} ${o.customerPhone} ${o.address.area}`}
          searchPlaceholder="Search by order number, customer or area"
          initialSort={{ key: 'placed', direction: 'desc' }}
          toolbar={<FilterSelect label="Store" value={storeId} onChange={setStoreId} options={[{ value: 'all', label: 'All stores' }, ...stores.map((s) => ({ value: s.id, label: s.name }))]} />}
          empty={orders.length === 0 ? 'No orders have been placed yet. New orders appear here as customers check out.' : 'No orders match this status and store. Try another tab or choose all stores.'}
        />
      </Panel>
    </>
  );
}
