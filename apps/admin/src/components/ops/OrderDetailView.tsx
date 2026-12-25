'use client';

import { ORDER_FLOW, ORDER_STATUS_LABEL, PAYMENT_LABELS, formatDateTime, formatPhone, formatPrice, isActiveOrder, nextOrderStatuses, pluralize, timeAgo, useAdminStaff, useAdminStore, type Order, type OrderStatus } from '@freshlyhub/core';
import { Badge, Button, ConfirmDialog, KeyValue, Notice, Photo, Textarea, cn, useToast } from '@freshlyhub/ui-web';
import { Package } from '@phosphor-icons/react';
import { useState } from 'react';
import { PageHeader, Panel } from '@/components/kit';
import { AssignRiderDialog, ReasonDialog, RefundDecisionDialog } from './dialogs';
import { AddressMap } from './map';
import { OrderStatusBadge, PAYMENT_SHORT, PaymentStatusBadge, RefundStatusBadge, VEHICLE_LABEL } from './status';
import { elapsedMs, formatElapsed, isLate, useNow } from './time';
import { Fact, Facts, Person, RecordNotFound } from './ui';

const FORWARD: Partial<Record<OrderStatus, { label: string; done: string }>> = {
  confirmed: { label: 'Confirm order', done: 'confirmed' },
  packing: { label: 'Start packing', done: 'moved to packing' },
  out_for_delivery: { label: 'Mark as packed', done: 'marked as packed and sent out for delivery' },
  delivered: { label: 'Mark as delivered', done: 'marked as delivered' },
  refunded: { label: 'Refund order', done: 'refunded' },
};

const CANCEL_REASONS = ['Customer asked to cancel', 'Item out of stock', 'No delivery partner available', 'Address is outside the service area'];
const SUBSTITUTION_LABEL: Record<Order['substitution'], string> = { best_match: 'Send the best match', call_me: 'Call before replacing', refund: 'Refund the missing item' };

type DialogKind = 'assign' | 'cancel' | 'deliver' | 'refund-order' | 'refund-approve' | 'refund-reject';

interface InternalNote {
  id: number;
  text: string;
  author: string;
  at: string;
}

function Timeline({ order }: { order: Order }) {
  const reached = new Set(order.timeline.map((t) => t.status));
  const upcoming = isActiveOrder(order.status) ? ORDER_FLOW.filter((s) => !reached.has(s)) : [];
  const steps = [...order.timeline.map((t) => ({ status: t.status, at: t.at as string | undefined })), ...upcoming.map((status) => ({ status, at: undefined as string | undefined }))];
  return (
    <ol>
      {steps.map((step, i) => {
        const done = step.at !== undefined;
        const stopped = step.status === 'cancelled';
        const lastStep = i === steps.length - 1;
        return (
          <li key={`${step.status}-${i}`} className="relative flex gap-3 pb-5 last:pb-0">
            {!lastStep ? <span aria-hidden="true" className={cn('absolute left-[5px] top-4 h-full border-l', steps[i + 1].at !== undefined ? 'border-primary' : 'border-dashed border-border-strong')} /> : null}
            <span aria-hidden="true" className={cn('relative mt-1 size-[11px] shrink-0 rounded-full', done ? (stopped ? 'bg-error' : 'bg-primary') : 'border border-border-strong bg-canvas')} />
            <div className="min-w-0">
              <p className={cn('text-title-sm', done ? 'text-ink' : 'text-muted')}>{ORDER_STATUS_LABEL[step.status]}</p>
              <p className="tabular text-caption-sm text-muted">{step.at ? formatDateTime(step.at) : 'Not yet'}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetailView({ id }: { id: string }) {
  const order = useAdminStore((s) => s.orders.find((o) => o.id === id));
  const riders = useAdminStore((s) => s.riders);
  const stores = useAdminStore((s) => s.stores);
  const customers = useAdminStore((s) => s.customers);
  const setOrderStatus = useAdminStore((s) => s.setOrderStatus);
  const staff = useAdminStaff();
  const toast = useToast();
  const now = useNow();
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [notes, setNotes] = useState<InternalNote[]>([]);
  const [draft, setDraft] = useState('');
  const [draftError, setDraftError] = useState<string>();

  if (!order) {
    return <RecordNotFound title="Order not found" body="This order does not exist, or the demo data was reset. Go back to the list and open it from there." backHref="/orders" backLabel="Back to orders" />;
  }

  const store = stores.find((s) => s.id === order.storeId);
  const rider = riders.find((r) => r.id === order.riderId);
  const customer = customers.find((c) => c.id === order.customerId);
  const active = isActiveOrder(order.status);
  const next = nextOrderStatuses(order.status);
  const forward = next.find((s) => s !== 'cancelled');
  const canCancel = next.includes('cancelled');
  const needsRiderFirst = forward === 'out_for_delivery' && !rider;
  const total = formatPrice(order.bill.total);
  const paidOnline = order.payment.method !== 'cod' && order.payment.status === 'paid';
  const refund = order.refund;
  const close = () => setDialog(null);

  const advance = () => {
    if (!forward) return;
    if (needsRiderFirst) return setDialog('assign');
    if (forward === 'delivered') return setDialog('deliver');
    if (forward === 'refunded') return setDialog('refund-order');
    setOrderStatus(order.id, forward);
    toast(`Order ${order.number} ${FORWARD[forward]?.done ?? 'updated'}`, { tone: 'success' });
  };

  const addNote = () => {
    const text = draft.trim();
    if (!text) return setDraftError('Write the note before adding it.');
    setNotes((list) => [{ id: list.length + 1, text, author: staff?.name ?? 'Staff', at: new Date().toISOString() }, ...list]);
    setDraft('');
    setDraftError(undefined);
    toast(`Note added to order ${order.number}`);
  };

  return (
    <>
      <PageHeader
        title={`Order ${order.number}`}
        back={{ href: '/orders', label: 'Orders' }}
        description={`Placed ${formatDateTime(order.placedAt)} at ${store?.name ?? 'an unknown store'}. ${order.slot.label}.`}
        actions={
          <>
            {canCancel ? (
              <Button variant="danger" size="md" onClick={() => setDialog('cancel')}>
                Cancel order
              </Button>
            ) : null}
            {forward ? (
              <Button variant={forward === 'refunded' ? 'secondary' : 'primary'} size="md" onClick={advance}>
                {needsRiderFirst ? 'Assign rider' : FORWARD[forward]?.label}
              </Button>
            ) : null}
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <OrderStatusBadge status={order.status} />
        <PaymentStatusBadge status={order.payment.status} />
        {isLate(order, now) ? <Badge tone="error">Late</Badge> : null}
        {active ? <span className="tabular text-caption text-muted">{formatElapsed(elapsedMs(order, now))} since it was placed, promised in {order.etaMin} min</span> : null}
        {order.status === 'cancelled' && order.cancelReason ? <span className="text-caption text-muted">Reason: {order.cancelReason}</span> : null}
      </div>

      {needsRiderFirst ? (
        <Notice tone="warning" className="mb-4">
          This order has no rider. Assign one before it can be marked as packed and sent out.
        </Notice>
      ) : null}

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid min-w-0 gap-4">
          {refund ? (
            <Panel title="Refund request" actions={<RefundStatusBadge status={refund.status} />}>
              <Facts columns={3}>
                <Fact label="Amount">
                  <span className="tabular font-semibold">{formatPrice(refund.amount)}</span>
                </Fact>
                <Fact label="Reason">{refund.reason}</Fact>
                <Fact label="Requested">{formatDateTime(refund.requestedAt)}</Fact>
              </Facts>
              <p className="mt-4 text-body-sm text-body">{refund.note || 'The customer did not add a note.'}</p>
              <p className="mt-1 text-caption-sm text-muted">{refund.photos.length ? `${pluralize(refund.photos.length, 'photo')} attached` : 'No photos attached'}</p>
              {refund.resolutionNote ? (
                <Notice tone={refund.status === 'rejected' ? 'warning' : 'success'} className="mt-4">
                  Note sent to the customer: {refund.resolutionNote}
                </Notice>
              ) : null}
              {refund.status === 'requested' ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => setDialog('refund-approve')}>
                    Approve refund
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setDialog('refund-reject')}>
                    Reject request
                  </Button>
                </div>
              ) : null}
            </Panel>
          ) : null}

          <Panel title="Items" description={`${pluralize(order.bill.itemCount, 'item')} from ${store?.name ?? 'the store'}`} flush>
            <ul>
              {order.items.map((item) => (
                <li key={`${item.productId}-${item.variantId}`} className="flex items-center gap-3 border-b border-hairline-soft px-5 py-3 last:border-0">
                  <Photo imageKey={item.image} alt="" className="size-12 shrink-0 rounded-sm" fallback={<Package className="size-5" />} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-title-sm text-ink">{item.name}</p>
                    <p className="tabular text-caption-sm text-muted">
                      {item.variantLabel}, {item.qty} at {formatPrice(item.price)} each
                    </p>
                  </div>
                  <p className="tabular text-title-sm text-ink">{formatPrice(item.price * item.qty)}</p>
                </li>
              ))}
            </ul>
          </Panel>

          <div className="grid items-start gap-4 md:grid-cols-2">
            <Panel title="Bill">
              <KeyValue label="Item total" value={formatPrice(order.bill.itemTotal)} />
              {order.bill.couponDiscount > 0 ? <KeyValue label={order.couponCode ? `Coupon ${order.couponCode}` : 'Coupon discount'} value={`-${formatPrice(order.bill.couponDiscount)}`} tone="success" /> : null}
              <KeyValue label="Delivery fee" value={order.bill.deliveryFeeWaived ? 'Free' : formatPrice(order.bill.deliveryFee)} tone={order.bill.deliveryFeeWaived ? 'success' : undefined} />
              <KeyValue label="Handling fee" value={formatPrice(order.bill.handlingFee)} />
              {order.bill.smallCartFee > 0 ? <KeyValue label="Small cart fee" value={formatPrice(order.bill.smallCartFee)} /> : null}
              {order.bill.tip > 0 ? <KeyValue label="Tip for the rider" value={formatPrice(order.bill.tip)} /> : null}
              {order.bill.walletUsed > 0 ? <KeyValue label="Paid from wallet" value={`-${formatPrice(order.bill.walletUsed)}`} /> : null}
              <div className="mt-2 border-t border-hairline pt-2">
                <KeyValue label="Total" value={total} bold />
              </div>
              {order.bill.totalSavings > 0 ? <p className="tabular mt-1 text-caption-sm text-muted">The customer saved {formatPrice(order.bill.totalSavings)} on this order.</p> : null}
            </Panel>

            <Panel title="Timeline">
              <Timeline order={order} />
            </Panel>
          </div>

          <Panel title="Internal notes" description="Seen by staff only. Kept on this page until you leave it.">
            <Textarea
              label="Add a note"
              hideLabel
              rows={2}
              placeholder="For example: customer called, wants the bag left with the guard."
              value={draft}
              error={draftError}
              onChange={(e) => {
                setDraft(e.target.value);
                if (draftError) setDraftError(undefined);
              }}
            />
            <Button size="sm" variant="secondary" className="mt-3" onClick={addNote}>
              Add note
            </Button>
            {notes.length === 0 ? (
              <p className="mt-4 text-body-sm text-muted">No notes on this order yet.</p>
            ) : (
              <ul className="mt-4 grid gap-3">
                {notes.map((note) => (
                  <li key={note.id} className="rounded-sm bg-surface-soft px-3.5 py-2.5">
                    <p className="whitespace-pre-wrap text-body-sm text-ink">{note.text}</p>
                    <p className="mt-1 text-caption-sm text-muted">
                      {note.author}, {timeAgo(note.at, new Date(now)).toLowerCase()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-1">
          <Panel title="Delivery">
            {rider ? (
              <Person name={rider.name} color={rider.avatarColor} size={40} href={`/riders/${rider.id}`} sub={`${VEHICLE_LABEL[rider.vehicle]}, ${formatPhone(rider.phone)}`} />
            ) : (
              <p className="text-body-sm text-muted">{active ? 'No rider assigned yet.' : 'No rider was assigned to this order.'}</p>
            )}
            {active ? (
              <Button size="sm" variant="secondary" className="mt-4" onClick={() => setDialog('assign')}>
                {rider ? 'Change rider' : 'Assign rider'}
              </Button>
            ) : null}
            <Facts className="mt-5">
              <Fact label="Store">{store?.name ?? 'Unknown store'}</Fact>
              <Fact label="Delivery slot">{order.slot.label}</Fact>
              <Fact label="If an item is missing">{SUBSTITUTION_LABEL[order.substitution]}</Fact>
              <Fact label="Delivered">{order.deliveredAt ? formatDateTime(order.deliveredAt) : 'Not yet'}</Fact>
            </Facts>
          </Panel>

          <Panel title="Customer">
            <Person name={order.customerName} size={40} href={customer ? `/customers/${customer.id}` : undefined} sub={formatPhone(order.customerPhone)} />
            {customer ? (
              <Facts className="mt-5">
                <Fact label="Orders so far">
                  <span className="tabular">{customer.orders}</span>
                </Fact>
                <Fact label="Total spent">
                  <span className="tabular">{formatPrice(customer.spend)}</span>
                </Fact>
              </Facts>
            ) : (
              <p className="mt-3 text-caption-sm text-muted">This customer has no profile in the console yet.</p>
            )}
            {order.rating ? (
              <p className="tabular mt-4 text-caption text-muted">
                Rated delivery {order.rating.delivery} of 5 and items {order.rating.items} of 5{order.rating.comment ? `. "${order.rating.comment}"` : '.'}
              </p>
            ) : null}
          </Panel>

          <Panel title="Delivery address">
            <p className="text-title-sm text-ink">{order.address.name}</p>
            <address className="mt-1 text-body-sm not-italic text-body">
              {[order.address.line1, order.address.line2, order.address.landmark].filter(Boolean).join(', ')}
              <br />
              {order.address.area}, {order.address.city} <span className="tabular">{order.address.pincode}</span>
            </address>
            {order.instructions.length || order.note ? <p className="mt-2 text-caption text-muted">Instructions: {[...order.instructions, order.note].filter(Boolean).join(', ')}</p> : null}
            <div className="mt-4">
              <AddressMap area={order.address.area} />
            </div>
          </Panel>

          <Panel title="Payment" actions={<PaymentStatusBadge status={order.payment.status} />}>
            <Facts>
              <Fact label="Method">{PAYMENT_LABELS[order.payment.method]}</Fact>
              <Fact label="Amount">
                <span className="tabular font-semibold">{total}</span>
              </Fact>
              <Fact label="Reference">
                <span className="tabular">{order.payment.reference ?? 'None for cash orders'}</span>
              </Fact>
              <Fact label="Collected by">{order.payment.method === 'cod' ? (order.payment.status === 'paid' ? (rider?.name ?? 'The rider') : 'Rider, on delivery') : 'Payment gateway'}</Fact>
            </Facts>
          </Panel>
        </div>
      </div>

      {dialog === 'assign' ? <AssignRiderDialog order={order} onClose={close} /> : null}

      {dialog === 'cancel' ? (
        <ReasonDialog
          title={`Cancel order ${order.number}`}
          consequence={paidOnline ? `${order.customerName} will be told, and ${total} goes back to their ${PAYMENT_SHORT[order.payment.method]} payment. A cancelled order cannot be reopened.` : `${order.customerName} will be told. No payment has been collected. A cancelled order cannot be reopened.`}
          label="Reason for cancelling"
          hint="Shown to the customer and kept on the order."
          presets={CANCEL_REASONS}
          emptyError="Choose or write the reason for cancelling."
          confirmLabel="Cancel order"
          cancelLabel="Keep order"
          destructive
          onClose={close}
          onConfirm={(reason) => {
            setOrderStatus(order.id, 'cancelled');
            // The store has no cancel action that takes a reason, so the reason and the payment reversal are written directly.
            useAdminStore.setState((s) => ({
              orders: s.orders.map((o) => (o.id === order.id ? { ...o, cancelReason: reason, payment: paidOnline ? { ...o.payment, status: 'refunded' as const } : o.payment } : o)),
            }));
            toast(`Order ${order.number} cancelled`);
            close();
          }}
        />
      ) : null}

      <ConfirmDialog
        open={dialog === 'deliver'}
        onClose={close}
        title={`Mark order ${order.number} as delivered`}
        body={order.payment.method === 'cod' ? `This closes the order and records ${total} as collected in cash by ${rider?.name ?? 'the rider'}. Do this only when the customer has the bag.` : 'This closes the order. Do this only when the customer has the bag. A delivered order cannot be moved back.'}
        confirmLabel="Mark as delivered"
        cancelLabel="Not yet"
        onConfirm={() => {
          setOrderStatus(order.id, 'delivered');
          toast(`Order ${order.number} marked as delivered`, { tone: 'success' });
          close();
        }}
      />

      <ConfirmDialog
        open={dialog === 'refund-order'}
        onClose={close}
        title={`Refund order ${order.number} in full`}
        body={`${total} will be returned to ${order.customerName} for the whole order. This cannot be undone.${refund?.status === 'requested' ? ' There is also a refund request waiting on this order for a smaller amount.' : ''}`}
        confirmLabel={`Refund ${total}`}
        cancelLabel="Go back"
        destructive
        onConfirm={() => {
          setOrderStatus(order.id, 'refunded');
          toast(`Order ${order.number} refunded, ${total} returned to ${order.customerName}`, { tone: 'success' });
          close();
        }}
      />

      {dialog === 'refund-approve' || dialog === 'refund-reject' ? <RefundDecisionDialog order={order} decision={dialog === 'refund-approve' ? 'approved' : 'rejected'} onClose={close} /> : null}
    </>
  );
}
