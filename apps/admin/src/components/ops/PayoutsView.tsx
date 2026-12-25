'use client';

import { formatDate, formatPrice, pluralize, useAdminStore, type Payout } from '@freshlyhub/core';
import { Button, ConfirmDialog, useToast } from '@freshlyhub/ui-web';
import { useState } from 'react';
import { DataTable, FilterSelect, PageHeader, Panel, type Column } from '@/components/kit';
import { PAYOUT_LABEL, PayoutBadge } from './status';
import { TextLink } from './ui';

type StatusFilter = 'all' | Payout['status'];
type Action = 'pay' | 'reject' | 'retry';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [{ value: 'all', label: 'All payouts' }, ...(['processing', 'paid', 'failed'] as const).map((value) => ({ value, label: PAYOUT_LABEL[value] }))];
const sum = (list: Payout[]) => list.reduce((s, p) => s + p.amount, 0);

export function PayoutsView() {
  const payouts = useAdminStore((s) => s.payouts);
  const setPayoutStatus = useAdminStore((s) => s.setPayoutStatus);
  const toast = useToast();
  const [status, setStatus] = useState<StatusFilter>('all');
  const [pending, setPending] = useState<{ id: string; action: Action } | null>(null);

  const ordered = [...payouts].sort((a, b) => Number(b.status === 'processing') - Number(a.status === 'processing') || Date.parse(b.requestedAt) - Date.parse(a.requestedAt));
  const rows = ordered.filter((p) => status === 'all' || p.status === status);
  const target = pending ? payouts.find((p) => p.id === pending.id) : undefined;
  const who = target?.riderName ?? 'the delivery partner';
  const amount = target ? formatPrice(target.amount) : '';
  const close = () => setPending(null);

  const confirm = () => {
    if (!target || !pending) return;
    if (pending.action === 'pay') {
      setPayoutStatus(target.id, 'paid');
      toast(`Payout of ${amount} to ${who} marked as paid`, { tone: 'success' });
    } else if (pending.action === 'reject') {
      setPayoutStatus(target.id, 'failed');
      toast(`Payout of ${amount} to ${who} rejected`);
    } else {
      setPayoutStatus(target.id, 'processing');
      toast(`Payout of ${amount} to ${who} moved back to processing`);
    }
    close();
  };

  const copy: Record<Action, { title: string; body: string; confirmLabel: string; destructive?: boolean }> = {
    pay: { title: `Approve and pay ${amount}`, body: `This records ${amount} as transferred to ${who} and stamps a bank reference on the payout. Do this only after the transfer has gone through. It cannot be undone.`, confirmLabel: 'Mark as paid' },
    reject: { title: `Reject payout of ${amount}`, body: `${who} will not be paid for this request and it will show as failed in their app. The money stays in their earnings balance and they can request it again.`, confirmLabel: 'Reject payout', destructive: true },
    retry: { title: `Retry payout of ${amount}`, body: `The request goes back to processing so it can be approved and paid to ${who}.`, confirmLabel: 'Move to processing' },
  };
  const dialog = pending ? copy[pending.action] : undefined;

  const columns: Column<Payout>[] = [
    { key: 'rider', header: 'Delivery partner', sortValue: (p) => p.riderName ?? '', cell: (p) => (p.riderId ? <TextLink href={`/riders/${p.riderId}`}>{p.riderName ?? 'Unknown partner'}</TextLink> : (p.riderName ?? 'Unknown partner')) },
    { key: 'amount', header: 'Amount', align: 'right', sortValue: (p) => p.amount, cell: (p) => <span className="font-semibold text-ink">{formatPrice(p.amount)}</span> },
    { key: 'status', header: 'Status', sortValue: (p) => PAYOUT_LABEL[p.status], cell: (p) => <PayoutBadge status={p.status} /> },
    { key: 'requested', header: 'Requested', sortValue: (p) => Date.parse(p.requestedAt), cell: (p) => <span className="tabular whitespace-nowrap">{formatDate(p.requestedAt)}</span> },
    { key: 'paid', header: 'Paid on', hideBelow: 'md', cell: (p) => (p.paidAt ? <span className="tabular whitespace-nowrap">{formatDate(p.paidAt)}</span> : <span className="text-muted">Not yet</span>) },
    { key: 'reference', header: 'Bank reference', hideBelow: 'lg', cell: (p) => (p.reference ? <span className="tabular">{p.reference}</span> : <span className="text-muted">None</span>) },
    {
      key: 'actions',
      header: 'Action',
      cell: (p) =>
        p.status === 'processing' ? (
          <span className="flex gap-2">
            <Button size="sm" onClick={() => setPending({ id: p.id, action: 'pay' })}>
              Mark as paid
            </Button>
            <Button size="sm" variant="danger" onClick={() => setPending({ id: p.id, action: 'reject' })}>
              Reject
            </Button>
          </span>
        ) : p.status === 'failed' ? (
          <Button size="sm" variant="secondary" onClick={() => setPending({ id: p.id, action: 'retry' })}>
            Retry payout
          </Button>
        ) : (
          <span className="text-caption-sm text-muted">Settled</span>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Payouts" description="Earnings that delivery partners have asked to withdraw. Requests still processing come first." />
      <Panel flush>
        <DataTable
          label="Payout requests"
          rows={rows}
          columns={columns}
          rowKey={(p) => p.id}
          searchText={(p) => `${p.riderName ?? ''} ${p.reference ?? ''}`}
          searchPlaceholder="Search by partner or bank reference"
          toolbar={<FilterSelect label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />}
          empty={payouts.length === 0 ? 'No payouts have been requested yet.' : 'No payouts have this status.'}
        />
        {rows.length > 0 ? (
          <div role="group" aria-label="Totals for the payouts listed" className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-hairline bg-surface-soft px-5 py-3 text-body-sm">
            <dl className="flex items-baseline gap-2">
              <dt className="text-title-sm text-ink">Total for {pluralize(rows.length, 'payout')}</dt>
              <dd className="tabular text-title-md text-ink">{formatPrice(sum(rows))}</dd>
            </dl>
            <dl className="flex flex-wrap gap-x-6 gap-y-1 text-caption text-muted">
              {(['processing', 'paid', 'failed'] as const).map((s) => (
                <div key={s} className="flex items-baseline gap-1.5">
                  <dt>{PAYOUT_LABEL[s]}</dt>
                  <dd className="tabular text-ink">{formatPrice(sum(rows.filter((p) => p.status === s)))}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </Panel>

      <ConfirmDialog open={!!dialog && !!target} onClose={close} onConfirm={confirm} title={dialog?.title ?? ''} body={dialog?.body ?? ''} confirmLabel={dialog?.confirmLabel ?? 'Confirm'} cancelLabel="Go back" destructive={dialog?.destructive} />
    </>
  );
}
