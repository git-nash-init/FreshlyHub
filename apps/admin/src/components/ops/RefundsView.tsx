'use client';

import { formatDateTime, formatPrice, pluralize, useAdminStore, type Order, type RefundRequest } from '@freshlyhub/core';
import { Button } from '@freshlyhub/ui-web';
import { useState } from 'react';
import { DataTable, FilterSelect, PageHeader, Panel, StatCard, type Column } from '@/components/kit';
import { RefundDecisionDialog } from './dialogs';
import { REFUND_LABEL, RefundStatusBadge } from './status';
import { TextLink } from './ui';

type RefundOrder = Order & { refund: RefundRequest };
type StatusFilter = 'all' | RefundRequest['status'];

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All requests' },
  { value: 'requested', label: REFUND_LABEL.requested },
  { value: 'refunded', label: REFUND_LABEL.refunded },
  { value: 'rejected', label: REFUND_LABEL.rejected },
];

export function RefundsView() {
  const orders = useAdminStore((s) => s.orders);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [decision, setDecision] = useState<{ orderId: string; decision: 'approved' | 'rejected' } | null>(null);

  const requests = orders
    .filter((o): o is RefundOrder => !!o.refund)
    // Pending requests first, then the most recent.
    .sort((a, b) => Number(b.refund.status === 'requested') - Number(a.refund.status === 'requested') || Date.parse(b.refund.requestedAt) - Date.parse(a.refund.requestedAt));
  const rows = requests.filter((o) => status === 'all' || o.refund.status === status);
  const pending = requests.filter((o) => o.refund.status === 'requested');
  const refunded = requests.filter((o) => o.refund.status === 'refunded');
  const target = decision ? orders.find((o) => o.id === decision.orderId) : undefined;

  const columns: Column<RefundOrder>[] = [
    { key: 'order', header: 'Order', cell: (o) => <TextLink href={`/orders/${o.id}`}>{o.number}</TextLink> },
    { key: 'customer', header: 'Customer', cell: (o) => <span className="block max-w-[11rem] truncate">{o.customerName}</span> },
    { key: 'amount', header: 'Amount', align: 'right', cell: (o) => <span className="font-semibold text-ink">{formatPrice(o.refund.amount)}</span> },
    {
      key: 'reason',
      header: 'Reason',
      cell: (o) => (
        <span className="block min-w-[11rem] max-w-xs">
          <span className="block text-ink">{o.refund.reason}</span>
          {o.refund.note ? <span className="block text-caption-sm text-muted">{o.refund.note}</span> : null}
        </span>
      ),
    },
    { key: 'photos', header: 'Photos', align: 'right', hideBelow: 'lg', cell: (o) => (o.refund.photos.length ? pluralize(o.refund.photos.length, 'photo') : 'None') },
    { key: 'requested', header: 'Requested', hideBelow: 'md', cell: (o) => <span className="tabular whitespace-nowrap">{formatDateTime(o.refund.requestedAt)}</span> },
    { key: 'status', header: 'Status', cell: (o) => <RefundStatusBadge status={o.refund.status} /> },
    {
      key: 'actions',
      header: 'Decision',
      cell: (o) =>
        o.refund.status === 'requested' ? (
          <span className="flex gap-2">
            <Button size="sm" onClick={() => setDecision({ orderId: o.id, decision: 'approved' })}>
              Approve refund
            </Button>
            <Button size="sm" variant="danger" onClick={() => setDecision({ orderId: o.id, decision: 'rejected' })}>
              Reject
            </Button>
          </span>
        ) : (
          <span className="block max-w-[14rem] text-caption-sm text-muted">{o.refund.resolutionNote ?? 'Closed without a note.'}</span>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Refunds" description="Refund requests raised by customers from their order page. Pending requests come first." />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard label="Pending requests" value={String(pending.length)} hint={pending.length ? `${formatPrice(pending.reduce((s, o) => s + o.refund.amount, 0))} waiting for a decision` : 'Nothing waiting'} />
        <StatCard label="Refunded" value={formatPrice(refunded.reduce((s, o) => s + o.refund.amount, 0))} hint={`Across ${pluralize(refunded.length, 'request')}`} />
        <StatCard label="Rejected" value={String(requests.filter((o) => o.refund.status === 'rejected').length)} hint="Closed without a refund" />
      </div>
      <Panel flush>
        <DataTable
          label="Refund requests"
          rows={rows}
          columns={columns}
          rowKey={(o) => o.id}
          searchText={(o) => `${o.number} ${o.customerName} ${o.refund.reason}`}
          searchPlaceholder="Search by order, customer or reason"
          toolbar={<FilterSelect label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />}
          empty={requests.length === 0 ? 'No refund requests yet. They appear here when a customer reports a problem with an order.' : 'No refund requests have this status.'}
        />
      </Panel>
      {target && decision ? <RefundDecisionDialog order={target} decision={decision.decision} onClose={() => setDecision(null)} /> : null}
    </>
  );
}
