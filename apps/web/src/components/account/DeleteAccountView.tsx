'use client';

import { formatPhone, formatPrice, isActiveOrder, pluralize, useAddressStore, useAuthStore, useOrderStore, useSupportStore, useWalletStore, useWishlistStore } from '@freshlyhub/core';
import { Button, ButtonLink, Card, ConfirmDialog, Input, Notice, Select, Textarea, useToast } from '@freshlyhub/ui-web';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AccountPage } from './shared';

const REASONS = ['I no longer need grocery delivery', 'I am moving out of Guwahati', 'Prices or fees are too high', 'I had a bad experience with an order', 'I have privacy concerns', 'I have another account', 'Other'];
const CONFIRM_PHRASE = 'delete my account';

function DeleteForm() {
  const router = useRouter();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const orders = useOrderStore((s) => s.orders);
  const balance = useWalletStore((s) => s.balance);
  const points = useWalletStore((s) => s.points);
  const addressCount = useAddressStore((s) => s.addresses.length);
  const wishlistCount = useWishlistStore((s) => s.ids.length);
  const openTickets = useSupportStore((s) => s.tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length);
  const activeOrder = orders.find((o) => isActiveOrder(o.status));

  const [reason, setReason] = useState('');
  const [detail, setDetail] = useState('');
  const [typed, setTyped] = useState('');
  const [errors, setErrors] = useState<{ reason?: string; typed?: string }>({});
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const losses = [
    { what: pluralize(orders.length, 'order'), detail: 'Your order history and invoices are erased after 30 days. Download any invoice you need first.' },
    { what: `${formatPrice(balance)} wallet balance`, detail: balance > 0 ? 'Refunded to your bank account. You can no longer spend it here.' : 'There is nothing to refund.' },
    { what: pluralize(points, 'point'), detail: points > 0 ? 'Lost for good. Points cannot be refunded, so convert them to wallet money first if you want their value.' : 'There is nothing to lose.' },
    { what: pluralize(addressCount, 'saved address', 'saved addresses'), detail: 'Removed from your account.' },
    { what: `${pluralize(wishlistCount, 'wishlist item')} and your cart`, detail: 'Cleared from this device.' },
    { what: pluralize(openTickets, 'open support request'), detail: openTickets > 0 ? 'Closed without a further reply.' : 'Your past requests and chats are erased.' },
  ];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!reason) next.reason = 'Choose a reason. It helps us fix what went wrong.';
    if (typed.trim().toLowerCase() !== CONFIRM_PHRASE) next.typed = `Type "${CONFIRM_PHRASE}" exactly to confirm.`;
    setErrors(next);
    if (!next.reason && !next.typed) setConfirming(true);
  };

  const confirm = () => {
    if (busy) return;
    setBusy(true);
    window.setTimeout(() => {
      useAuthStore.getState().deleteAccount();
      toast('Your account has been deleted and you are signed out.');
      router.replace('/shop');
    }, 900);
  };

  if (!user) return null;

  if (activeOrder) {
    return (
      <div className="flex max-w-2xl flex-col items-start gap-4">
        <Notice tone="warning" className="w-full">
          Order {activeOrder.number} is still on its way, so your account cannot be deleted yet. Wait for it to be delivered, or cancel it first.
        </Notice>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`/order/${activeOrder.id}`}>View order</ButtonLink>
          <ButtonLink href="/account/settings" variant="ghost">
            Back to settings
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex max-w-2xl flex-col gap-6">
      <Card as="section" className="p-4 md:p-5">
        <h2 className="text-display-sm text-ink">What you will lose</h2>
        <p className="mt-1 text-body-sm text-muted">
          This is the account for {formatPhone(user.phone)}
          {user.name ? `, ${user.name}` : ''}.
        </p>
        <dl className="mt-3 divide-y divide-hairline-soft">
          {losses.map((loss) => (
            <div key={loss.what} className="py-3">
              <dt className="tabular text-title-sm text-ink">{loss.what}</dt>
              <dd className="mt-0.5 text-body-sm text-body">{loss.detail}</dd>
            </div>
          ))}
        </dl>
        {points >= 200 ? (
          <ButtonLink href="/account/points" variant="secondary" className="mt-2">
            Convert points first
          </ButtonLink>
        ) : null}
      </Card>

      <Select
        label="Why are you leaving?"
        value={reason}
        error={errors.reason}
        onChange={(e) => {
          setReason(e.target.value);
          setErrors((x) => ({ ...x, reason: undefined }));
        }}
      >
        <option value="">Choose a reason</option>
        {REASONS.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </Select>

      <Textarea label="Anything we could have done better? (optional)" value={detail} maxLength={400} rows={3} onChange={(e) => setDetail(e.target.value)} />

      <Input
        label={`Type "${CONFIRM_PHRASE}" to confirm`}
        value={typed}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        error={errors.typed}
        onChange={(e) => {
          setTyped(e.target.value);
          setErrors((x) => ({ ...x, typed: undefined }));
        }}
      />

      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <ButtonLink href="/account/settings" variant="ghost" size="lg">
          Keep my account
        </ButtonLink>
        <Button type="submit" variant="danger" size="lg">
          Delete account
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => (busy ? undefined : setConfirming(false))}
        onConfirm={confirm}
        loading={busy}
        destructive
        title="Delete your account for good?"
        confirmLabel="Delete account"
        cancelLabel="Keep my account"
        body={
          <>
            <p>
              You will be signed out now. Your {pluralize(orders.length, 'order')}, {pluralize(addressCount, 'address', 'addresses')} and {pluralize(points, 'point')} are removed
              {balance > 0 ? `, and your ${formatPrice(balance)} wallet balance is refunded to your bank account` : ''}.
            </p>
            <p className="mt-2">This cannot be undone.</p>
          </>
        }
      />
    </form>
  );
}

export function DeleteAccountView() {
  return (
    <AccountPage title="Delete account" description="Deleting is permanent. Read what is removed before you continue." rows={3} rowClassName="h-24">
      <DeleteForm />
    </AccountPage>
  );
}
