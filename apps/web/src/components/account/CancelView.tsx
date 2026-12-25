'use client';

import { CANCEL_REASONS, formatPrice, pluralize, useOrderStore, type Order } from '@freshlyhub/core';
import { Button, ButtonLink, Card, ConfirmDialog, Notice, RadioRow, Textarea, useToast } from '@freshlyhub/ui-web';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { OrderItemRow, OrderScaffold, canCancel } from './order-parts';
import { BackLink, PageHeader, RadioGroup } from './shared';

/** Mirrors the order store: online payments and any wallet money used go back to the wallet. */
function moneyBack(order: Order) {
  const paidOnline = order.payment.method !== 'cod';
  return { paidOnline, amount: paidOnline ? order.bill.total + order.bill.walletUsed : order.bill.walletUsed };
}

function CancelForm({ order }: { order: Order }) {
  const router = useRouter();
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{ reason?: string; note?: string }>({});
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const { paidOnline, amount } = moneyBack(order);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!reason) next.reason = 'Choose the reason that fits best.';
    if (reason === 'Other' && note.trim().length < 5) next.note = 'Tell us the reason in a few words so we can improve.';
    setErrors(next);
    if (!next.reason && !next.note) setConfirming(true);
  };

  const confirm = () => {
    if (busy) return;
    setBusy(true);
    window.setTimeout(() => {
      useOrderStore.getState().cancel(order.id, note.trim() ? `${reason}: ${note.trim()}` : reason);
      toast(amount > 0 ? `Order cancelled. ${formatPrice(amount)} is back in your wallet.` : 'Order cancelled.', { tone: 'success' });
      router.replace(`/order/${order.id}`);
    }, 700);
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <RadioGroup legend="Why are you cancelling?" error={errors.reason}>
        {CANCEL_REASONS.map((r) => (
          <RadioRow
            key={r}
            name="cancel-reason"
            value={r}
            label={r}
            checked={reason === r}
            onChange={() => {
              setReason(r);
              setErrors((x) => ({ ...x, reason: undefined }));
            }}
          />
        ))}
      </RadioGroup>

      <Textarea
        label={reason === 'Other' ? 'Your reason' : 'Anything else we should know (optional)'}
        value={note}
        maxLength={240}
        rows={3}
        error={errors.note}
        hint="Up to 240 characters."
        onChange={(e) => {
          setNote(e.target.value);
          setErrors((x) => ({ ...x, note: undefined }));
        }}
      />

      <Card as="section" className="p-4">
        <h2 className="text-title-md text-ink">What happens to your money</h2>
        {paidOnline ? (
          <p className="mt-1.5 text-body-sm text-body">
            You paid {formatPrice(amount)} for this order. The full amount goes to your FreshlyHub wallet as soon as you cancel, and you can spend it on your next order.
          </p>
        ) : amount > 0 ? (
          <p className="mt-1.5 text-body-sm text-body">
            You chose cash on delivery, so there is nothing to collect. The {formatPrice(amount)} of wallet balance used on this order goes back to your wallet as soon as you cancel.
          </p>
        ) : (
          <p className="mt-1.5 text-body-sm text-body">You chose cash on delivery and nothing has been charged, so there is nothing to refund.</p>
        )}
        <p className="mt-2 text-caption-sm text-muted">Cancelling is free until your order leaves the store.</p>
      </Card>

      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <ButtonLink href={`/order/${order.id}`} variant="ghost" size="lg">
          Keep order
        </ButtonLink>
        <Button type="submit" variant="danger" size="lg">
          Cancel order
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => (busy ? undefined : setConfirming(false))}
        onConfirm={confirm}
        loading={busy}
        destructive
        title={`Cancel order ${order.number}?`}
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        body={
          <>
            <p>
              The store stops preparing your {pluralize(order.bill.itemCount, 'item')} and nothing is delivered.{' '}
              {amount > 0 ? `${formatPrice(amount)} goes back to your wallet.` : 'Nothing has been charged.'}
            </p>
            <p className="mt-2">A cancelled order cannot be reopened. You would need to place it again.</p>
          </>
        }
      />
    </form>
  );
}

function Cancel({ order }: { order: Order }) {
  const cancellable = canCancel(order);
  return (
    <>
      <BackLink href={`/order/${order.id}`} label="Order details" />
      <PageHeader title="Cancel order" description={`Order ${order.number}, ${pluralize(order.bill.itemCount, 'item')}, ${formatPrice(order.bill.total + order.bill.walletUsed)}`} />
      {cancellable ? (
        <>
          <ul className="mb-6 divide-y divide-hairline-soft rounded-md border border-hairline px-4">
            {order.items.map((item) => (
              <li key={`${item.productId}-${item.variantId}`}>
                <OrderItemRow item={item} />
              </li>
            ))}
          </ul>
          <CancelForm order={order} />
        </>
      ) : (
        <div className="flex flex-col items-start gap-4">
          <Notice tone={order.status === 'cancelled' ? 'info' : 'warning'} className="w-full">
            {order.status === 'cancelled'
              ? 'This order is already cancelled.'
              : order.status === 'out_for_delivery'
                ? 'This order has left the store, so it can no longer be cancelled here. Our support team can still help.'
                : 'This order is complete, so there is nothing to cancel. If something was wrong with it, request a refund from the order page.'}
          </Notice>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/order/${order.id}`}>Back to order</ButtonLink>
            <ButtonLink href={`/account/support/new?orderId=${order.id}`} variant="ghost">
              Get help
            </ButtonLink>
          </div>
        </div>
      )}
    </>
  );
}

export function CancelView({ id }: { id: string }) {
  return (
    <OrderScaffold id={id} narrow>
      {(order) => <Cancel order={order} />}
    </OrderScaffold>
  );
}
