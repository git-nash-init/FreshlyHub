'use client';

import { KYC_DOCUMENTS, formatDate, formatDateTime, formatPhone, formatPrice, isActiveOrder, useAdminStore, type KycDocument, type KycStatus, type Rider } from '@freshlyhub/core';
import { Avatar, Badge, Button, ConfirmDialog, Notice, ProgressBar, useToast } from '@freshlyhub/ui-web';
import { useState } from 'react';
import { PageHeader, Panel, StatCard } from '@/components/kit';
import { count } from './analytics';
import { ReasonDialog } from './dialogs';
import { KycBadge, OnlineBadge, OrderStatusBadge, PayoutBadge, VEHICLE_LABEL } from './status';
import { Fact, Facts, RecordNotFound, SimpleTable, TextLink } from './ui';

type DocStatus = KycDocument['status'] | 'not_required';
const DOC_LABEL: Record<DocStatus, string> = { missing: 'Not uploaded', uploaded: 'Uploaded, to check', verified: 'Verified', rejected: 'Rejected', not_required: 'Not required' };
const DOC_TONE: Record<DocStatus, 'neutral' | 'warning' | 'success' | 'error'> = { missing: 'neutral', uploaded: 'warning', verified: 'success', rejected: 'error', not_required: 'neutral' };

/** Cash a partner may carry before a deposit at the hub is due. */
const CASH_LIMIT = 2000;

/** Where each document stands before anyone on this page has touched it, read off the application status. */
function baseDocStatus(doc: KycDocument, rider: Rider): DocStatus {
  if (rider.vehicle === 'bicycle' && (doc.id === 'licence' || doc.id === 'rc')) return 'not_required';
  const byApplication: Record<KycStatus, DocStatus> = { approved: 'verified', in_review: 'uploaded', rejected: 'uploaded', not_started: 'missing' };
  return byApplication[rider.kycStatus];
}

function hash(text: string): number {
  let h = 7;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 9973;
  return h;
}

type DialogKind = 'approve' | 'reject' | 'revoke' | 'reopen';

export function RiderDetailView({ id }: { id: string }) {
  const rider = useAdminStore((s) => s.riders.find((r) => r.id === id));
  const orders = useAdminStore((s) => s.orders);
  const payouts = useAdminStore((s) => s.payouts);
  const stores = useAdminStore((s) => s.stores);
  const setRiderKyc = useAdminStore((s) => s.setRiderKyc);
  const toast = useToast();
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [checked, setChecked] = useState<Partial<Record<KycDocument['id'], DocStatus>>>({});
  const [decisionNote, setDecisionNote] = useState<string>();

  if (!rider) {
    return <RecordNotFound title="Delivery partner not found" body="This delivery partner does not exist, or the demo data was reset. Go back to the list and open the profile from there." backHref="/riders" backLabel="Back to delivery partners" />;
  }

  const reviewing = rider.kycStatus === 'in_review';
  const docs = KYC_DOCUMENTS.map((doc) => {
    const base = baseDocStatus(doc, rider);
    return { ...doc, status: reviewing && base !== 'not_required' ? (checked[doc.id] ?? base) : base };
  });
  const required = docs.filter((d) => d.status !== 'not_required');
  const verified = required.filter((d) => d.status === 'verified').length;
  const allVerified = verified === required.length;
  const first = rider.name.split(' ')[0];
  const store = stores.find((s) => s.id === rider.storeId);
  const deliveries = orders.filter((o) => o.riderId === rider.id).sort((a, b) => Date.parse(b.placedAt) - Date.parse(a.placedAt));
  const inHand = deliveries.filter((o) => isActiveOrder(o.status)).length;
  const riderPayouts = payouts.filter((p) => p.riderId === rider.id).sort((a, b) => Date.parse(b.requestedAt) - Date.parse(a.requestedAt));
  const seed = hash(rider.id);
  const experienced = rider.deliveries > 0;
  const close = () => setDialog(null);

  const markDoc = (doc: Pick<KycDocument, 'id' | 'title'>, status: 'verified' | 'rejected') => {
    setChecked((prev) => ({ ...prev, [doc.id]: status }));
    toast(`${doc.title} marked as ${status} for ${rider.name}`, { tone: status === 'verified' ? 'success' : 'default' });
  };

  return (
    <>
      <PageHeader
        title={rider.name}
        back={{ href: '/riders', label: 'Delivery partners' }}
        description={`${VEHICLE_LABEL[rider.vehicle]} partner in ${rider.zone}, with FreshlyHub since ${formatDate(rider.joinedAt)}.`}
        actions={
          <>
            <KycBadge status={rider.kycStatus} />
            <OnlineBadge online={rider.isOnline} />
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Rating" value={experienced ? rider.rating.toFixed(1) : 'None yet'} hint={experienced ? 'Out of 5, from customers' : 'Shown after the first delivery'} />
        <StatCard label="Deliveries" value={count(rider.deliveries)} hint={inHand ? `${inHand} in hand right now` : 'All time'} />
        <StatCard label="On-time deliveries" value={experienced ? `${90 + (seed % 8)}%` : 'None yet'} hint="Inside the promised time, last 30 days" />
        <StatCard label="Requests accepted" value={experienced ? `${84 + (seed % 13)}%` : 'None yet'} hint="Of orders offered, last 30 days" />
      </div>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid min-w-0 gap-4">
          <Panel title="KYC documents" description={reviewing ? `${verified} of ${required.length} documents verified` : undefined} flush>
            <ul>
              {docs.map((doc) => (
                <li key={doc.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline-soft px-5 py-3">
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="text-title-sm text-ink">{doc.title}</p>
                    <p className="text-caption-sm text-muted">{doc.status === 'not_required' ? 'Not needed for bicycle deliveries' : doc.hint}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={DOC_TONE[doc.status]}>{DOC_LABEL[doc.status]}</Badge>
                    {reviewing && doc.status !== 'not_required' ? (
                      <>
                        <Button size="sm" variant="secondary" disabled={doc.status === 'verified'} aria-label={`Mark ${doc.title} as verified`} onClick={() => markDoc(doc, 'verified')}>
                          Verify
                        </Button>
                        <Button size="sm" variant="ghost" disabled={doc.status === 'rejected'} aria-label={`Mark ${doc.title} as rejected`} onClick={() => markDoc(doc, 'rejected')}>
                          Reject
                        </Button>
                      </>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
            <div className="px-5 py-4">
              {decisionNote ? (
                <Notice tone="info" className="mb-4">
                  Reason recorded: {decisionNote}
                </Notice>
              ) : null}
              {rider.kycStatus === 'in_review' ? (
                <>
                  <p className="mb-3 text-caption text-muted">{allVerified ? 'Every document is verified. The application can be approved.' : 'Verify each document before approving the application, or reject it with a reason.'}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button size="md" disabled={!allVerified} onClick={() => setDialog('approve')}>
                      Approve application
                    </Button>
                    <Button size="md" variant="danger" onClick={() => setDialog('reject')}>
                      Reject application
                    </Button>
                  </div>
                </>
              ) : rider.kycStatus === 'approved' ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-caption text-muted">{first} is approved and can go online.</p>
                  <Button size="sm" variant="danger" onClick={() => setDialog('revoke')}>
                    Revoke approval
                  </Button>
                </div>
              ) : rider.kycStatus === 'rejected' ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-caption text-muted">This application was rejected. {first} cannot go online.</p>
                  <Button size="sm" variant="secondary" onClick={() => setDialog('reopen')}>
                    Move back to review
                  </Button>
                </div>
              ) : (
                <p className="text-caption text-muted">{first} has not uploaded any documents yet. There is nothing to review.</p>
              )}
            </div>
          </Panel>

          <Panel title="Recent deliveries" description="Orders assigned to this partner" flush>
            <SimpleTable
              label={`Orders assigned to ${rider.name}`}
              rows={deliveries.slice(0, 8)}
              rowKey={(o) => o.id}
              empty={`No orders have been assigned to ${first} yet.`}
              columns={[
                { key: 'order', header: 'Order', cell: (o) => <TextLink href={`/orders/${o.id}`}>{o.number}</TextLink> },
                { key: 'customer', header: 'Customer', hideBelow: 'sm', cell: (o) => o.customerName },
                { key: 'area', header: 'Drop area', cell: (o) => o.address.area },
                { key: 'status', header: 'Status', cell: (o) => <OrderStatusBadge status={o.status} /> },
                { key: 'placed', header: 'Placed', hideBelow: 'md', cell: (o) => <span className="tabular whitespace-nowrap">{formatDateTime(o.placedAt)}</span> },
                { key: 'total', header: 'Order total', align: 'right', cell: (o) => formatPrice(o.bill.total) },
              ]}
            />
          </Panel>

          <Panel title="Payouts" description="Weekly earnings sent to the partner's bank account" actions={<TextLink href="/payouts" className="text-caption">All payouts</TextLink>} flush>
            <SimpleTable
              label={`Payouts to ${rider.name}`}
              rows={riderPayouts}
              rowKey={(p) => p.id}
              empty={`No payouts have been requested by ${first} yet.`}
              columns={[
                { key: 'requested', header: 'Requested', cell: (p) => <span className="tabular whitespace-nowrap">{formatDate(p.requestedAt)}</span> },
                { key: 'status', header: 'Status', cell: (p) => <PayoutBadge status={p.status} /> },
                { key: 'paid', header: 'Paid on', hideBelow: 'sm', cell: (p) => (p.paidAt ? <span className="tabular whitespace-nowrap">{formatDate(p.paidAt)}</span> : <span className="text-muted">Not yet</span>) },
                { key: 'reference', header: 'Bank reference', hideBelow: 'md', cell: (p) => (p.reference ? <span className="tabular">{p.reference}</span> : <span className="text-muted">None</span>) },
                { key: 'amount', header: 'Amount', align: 'right', cell: (p) => formatPrice(p.amount) },
              ]}
            />
          </Panel>
        </div>

        <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-1">
          <Panel title="Profile">
            <div className="mb-5 flex items-center gap-3">
              <Avatar name={rider.name} color={rider.avatarColor} size={48} />
              <div className="min-w-0">
                <p className="truncate text-title-md text-ink">{rider.name}</p>
                <p className="tabular text-body-sm text-muted">{formatPhone(rider.phone)}</p>
              </div>
            </div>
            <Facts>
              <Fact label="Vehicle">{VEHICLE_LABEL[rider.vehicle]}</Fact>
              <Fact label="Registration">
                <span className="tabular">{rider.vehicleNumber}</span>
              </Fact>
              <Fact label="Zone">{rider.zone}</Fact>
              <Fact label="Home store">{store?.name ?? 'Not set'}</Fact>
              <Fact label="Joined">{formatDate(rider.joinedAt)}</Fact>
              <Fact label="Availability">{rider.isOnline ? 'Online now' : 'Offline'}</Fact>
            </Facts>
          </Panel>

          <Panel title="Cash balance" description="Cash collected on delivery and not yet deposited">
            <p className="tabular text-[28px] font-bold leading-tight tracking-[-0.3px] text-ink">{formatPrice(rider.cashInHand)}</p>
            <ProgressBar value={rider.cashInHand / CASH_LIMIT} label={`Cash in hand against the ${formatPrice(CASH_LIMIT)} deposit limit`} className="mt-3" />
            <p className="tabular mt-2 text-caption-sm text-muted">
              {rider.cashInHand >= CASH_LIMIT
                ? `Over the ${formatPrice(CASH_LIMIT)} limit. A deposit at the hub is due before the next cash order.`
                : rider.cashInHand === 0
                  ? 'Nothing to deposit.'
                  : `${formatPrice(CASH_LIMIT - rider.cashInHand)} more before a deposit at the hub is due. The limit is ${formatPrice(CASH_LIMIT)}.`}
            </p>
          </Panel>
        </div>
      </div>

      <ConfirmDialog
        open={dialog === 'approve'}
        onClose={close}
        title={`Approve ${rider.name}`}
        body={`${first} will be able to go online and accept orders in ${rider.zone} straight away. You can revoke the approval later.`}
        confirmLabel="Approve application"
        cancelLabel="Not yet"
        onConfirm={() => {
          setRiderKyc(rider.id, 'approved');
          setDecisionNote(undefined);
          toast(`KYC approved for ${rider.name}`, { tone: 'success' });
          close();
        }}
      />

      <ConfirmDialog
        open={dialog === 'reopen'}
        onClose={close}
        title="Move the application back to review"
        body={`${first}'s documents will show as waiting to be checked again. They still cannot go online until the application is approved.`}
        confirmLabel="Move back to review"
        cancelLabel="Leave as rejected"
        onConfirm={() => {
          setRiderKyc(rider.id, 'in_review');
          setChecked({});
          setDecisionNote(undefined);
          toast(`KYC application reopened for ${rider.name}`);
          close();
        }}
      />

      {dialog === 'reject' || dialog === 'revoke' ? (
        <ReasonDialog
          title={dialog === 'reject' ? `Reject ${rider.name}'s application` : `Revoke approval for ${rider.name}`}
          consequence={
            dialog === 'reject'
              ? `${first} will be told the application was rejected and why. They cannot go online until it is reviewed again.`
              : `${first} will be taken offline and cannot accept orders.${inHand ? ` Reassign the ${inHand === 1 ? 'order' : `${inHand} orders`} they are carrying first.` : ''}`
          }
          label="Reason"
          hint="Sent to the delivery partner."
          presets={dialog === 'reject' ? ['Photo on the Aadhaar card is unclear', 'Driving licence has expired', 'Name on the documents does not match'] : ['Repeated customer complaints', 'Cash not deposited on time', 'Documents found to be invalid']}
          emptyError="Write the reason so the partner knows what to fix."
          confirmLabel={dialog === 'reject' ? 'Reject application' : 'Revoke approval'}
          destructive
          onClose={close}
          onConfirm={(reason) => {
            setRiderKyc(rider.id, 'rejected');
            // The store has no action for availability, so a revoked partner is taken offline directly.
            if (dialog === 'revoke') useAdminStore.setState((state) => ({ riders: state.riders.map((r) => (r.id === rider.id ? { ...r, isOnline: false } : r)) }));
            setDecisionNote(reason);
            toast(dialog === 'reject' ? `KYC application rejected for ${rider.name}` : `Approval revoked for ${rider.name}`);
            close();
          }}
        />
      ) : null}
    </>
  );
}
