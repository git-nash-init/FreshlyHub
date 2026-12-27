'use client';

import { formatDate, formatDateTime, formatPhone, formatPrice, timeAgo, useAdminStaff, useAdminStore, type Customer } from '@freshlyhub/core';
import { Button, ConfirmDialog, Dialog, Input, Notice, RadioRow, Textarea, useToast } from '@freshlyhub/ui-web';
import { useId, useState, type FormEvent } from 'react';
import { PageHeader, Panel, StatCard } from '@/components/kit';
import { CustomerStatusBadge, OrderStatusBadge, PAYMENT_SHORT } from './status';
import { useNow } from './time';
import { Fact, Facts, RecordNotFound, SimpleTable, TextLink, useReturnFocus } from './ui';

/** The most one adjustment may move, so a typing slip cannot credit a fortune. */
const ADJUST_LIMIT = 5000;

interface Adjustment {
  id: number;
  kind: 'credit' | 'debit';
  amount: number;
  reason: string;
  by: string;
  at: string;
}

/** Credit or debit a wallet. The dialog states the resulting balance before anything is saved. */
function WalletDialog({ customer, onClose, onDone }: { customer: Customer; onClose: () => void; onDone: (kind: 'credit' | 'debit', amount: number, reason: string) => void }) {
  const formId = useId();
  useReturnFocus();
  const [kind, setKind] = useState<'credit' | 'debit'>('credit');
  const [amountText, setAmountText] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<{ amount?: string; reason?: string }>({});

  const first = customer.name.split(' ')[0];
  const amount = Number(amountText);
  const usable = /^\d+$/.test(amountText.trim()) && amount > 0;
  const after = usable ? (kind === 'credit' ? customer.walletBalance + amount : customer.walletBalance - amount) : undefined;

  const amountError = (): string | undefined => {
    const text = amountText.trim();
    if (!text) return 'Enter the amount in rupees.';
    if (!/^\d+$/.test(text)) return 'Use whole rupees only, with no decimals or symbols.';
    if (amount <= 0) return 'Enter an amount greater than zero.';
    if (amount > ADJUST_LIMIT) return `One adjustment can be at most ${formatPrice(ADJUST_LIMIT)}. Split a larger amount into separate adjustments.`;
    if (kind === 'debit' && amount > customer.walletBalance) return customer.walletBalance === 0 ? `${first}'s wallet is empty, so there is nothing to debit.` : `${first}'s wallet holds ${formatPrice(customer.walletBalance)}. Enter ${formatPrice(customer.walletBalance)} or less.`;
    return undefined;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = reason.trim();
    const next = { amount: amountError(), reason: !text ? 'Write the reason for this adjustment.' : text.length < 5 ? 'Add a little more detail, at least 5 characters.' : undefined };
    setErrors(next);
    if (next.amount || next.reason) return;
    onDone(kind, amount, text);
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="Adjust wallet"
      description={`${customer.name}'s wallet holds ${formatPrice(customer.walletBalance)}.`}
      size="sm"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            Go back
          </Button>
          <Button type="submit" form={formId}>
            {usable ? `${kind === 'credit' ? 'Credit' : 'Debit'} ${formatPrice(amount)}` : kind === 'credit' ? 'Credit wallet' : 'Debit wallet'}
          </Button>
        </div>
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="grid gap-4">
        <fieldset className="grid gap-2 sm:grid-cols-2">
          <legend className="mb-1.5 text-caption text-body">Type of adjustment</legend>
          <RadioRow name={`${formId}-kind`} label="Credit" description="Add money" checked={kind === 'credit'} onChange={() => setKind('credit')} />
          <RadioRow name={`${formId}-kind`} label="Debit" description="Take money out" checked={kind === 'debit'} onChange={() => setKind('debit')} />
        </fieldset>
        <Input
          label="Amount"
          prefix={'\u20b9'}
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          value={amountText}
          error={errors.amount}
          hint={`Whole rupees, up to ${formatPrice(ADJUST_LIMIT)}.`}
          onChange={(e) => {
            setAmountText(e.target.value);
            if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
          }}
        />
        <Textarea
          label="Reason"
          rows={3}
          maxLength={300}
          placeholder="For example: goodwill credit for the late delivery of FH-481037."
          hint="Kept with the adjustment for the finance team."
          value={reason}
          error={errors.reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (errors.reason) setErrors((prev) => ({ ...prev, reason: undefined }));
          }}
        />
        <Notice tone={kind === 'debit' ? 'warning' : 'info'}>
          {after !== undefined && after >= 0
            ? `The balance will change from ${formatPrice(customer.walletBalance)} to ${formatPrice(after)} as soon as you confirm. ${first} will see it in the app.`
            : `The new balance is shown here once you enter a valid amount. ${first} will see the change in the app.`}
        </Notice>
      </form>
    </Dialog>
  );
}

export function CustomerDetailView({ id }: { id: string }) {
  const customer = useAdminStore((s) => s.customers.find((c) => c.id === id));
  const allOrders = useAdminStore((s) => s.orders);
  const adjustWallet = useAdminStore((s) => s.adjustWallet);
  const setCustomerStatus = useAdminStore((s) => s.setCustomerStatus);
  const staff = useAdminStaff();
  const toast = useToast();
  const now = useNow(60000);
  const [walletOpen, setWalletOpen] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(false);
  const [adjustments, setAdjustments] = useState<Adjustment[]>([]);

  if (!customer) {
    return <RecordNotFound title="Customer not found" body="This customer does not exist, or the demo data was reset. Go back to the list and open the profile from there." backHref="/customers" backLabel="Back to customers" />;
  }

  const first = customer.name.split(' ')[0];
  const blocked = customer.status === 'blocked';
  const orders = allOrders.filter((o) => o.customerId === customer.id).sort((a, b) => Date.parse(b.placedAt) - Date.parse(a.placedAt));

  return (
    <>
      <PageHeader
        title={customer.name}
        back={{ href: '/customers', label: 'Customers' }}
        description={`Customer in ${customer.area} since ${formatDate(customer.joinedAt)}.`}
        actions={
          <>
            <CustomerStatusBadge status={customer.status} />
            <Button variant={blocked ? 'secondary' : 'danger'} size="md" onClick={() => setConfirmStatus(true)}>
              {blocked ? 'Unblock customer' : 'Block customer'}
            </Button>
          </>
        }
      />

      {blocked ? (
        <Notice tone="warning" className="mb-4">
          This account is blocked. {first} cannot place new orders until it is unblocked.
        </Notice>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Orders" value={String(customer.orders)} hint={customer.lastOrderAt ? `Last order ${timeAgo(customer.lastOrderAt, new Date(now)).toLowerCase()}` : 'No orders yet'} />
        <StatCard label="Total spent" value={formatPrice(customer.spend)} hint="Across all delivered orders" />
        <StatCard label="Average order value" value={customer.orders ? formatPrice(Math.round(customer.spend / customer.orders)) : formatPrice(0)} hint="Total spent divided by orders" />
        <StatCard label="Wallet balance" value={formatPrice(customer.walletBalance)} hint="Refunds, credits and money added" />
      </div>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel title="Orders" description={orders.length ? `${orders.length} on record in the console, newest first` : undefined} flush>
          <SimpleTable
            label={`Orders placed by ${customer.name}`}
            rows={orders}
            rowKey={(o) => o.id}
            minWidth={560}
            empty={`No orders from ${first} are on record in the console.`}
            columns={[
              { key: 'order', header: 'Order', cell: (o) => <TextLink href={`/orders/${o.id}`}>{o.number}</TextLink> },
              { key: 'placed', header: 'Placed', cell: (o) => <span className="tabular whitespace-nowrap">{formatDateTime(o.placedAt)}</span> },
              { key: 'items', header: 'Items', align: 'right', hideBelow: 'sm', cell: (o) => o.bill.itemCount },
              { key: 'payment', header: 'Payment', hideBelow: 'md', cell: (o) => PAYMENT_SHORT[o.payment.method] },
              { key: 'status', header: 'Status', cell: (o) => <OrderStatusBadge status={o.status} /> },
              { key: 'total', header: 'Total', align: 'right', cell: (o) => formatPrice(o.bill.total) },
            ]}
          />
        </Panel>

        <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-1">
          <Panel title="Profile">
            <Facts>
              <Fact label="Phone">
                <span className="tabular">{formatPhone(customer.phone)}</span>
              </Fact>
              <Fact label="Email">{customer.email ?? 'Not provided'}</Fact>
              <Fact label="Area">{customer.area}</Fact>
              <Fact label="Joined">{formatDate(customer.joinedAt)}</Fact>
              <Fact label="Last order">{customer.lastOrderAt ? formatDateTime(customer.lastOrderAt) : 'No orders yet'}</Fact>
              <Fact label="Customer ID">
                <span className="tabular">{customer.id}</span>
              </Fact>
            </Facts>
          </Panel>

          <Panel
            title="Wallet"
            actions={
              <Button size="sm" variant="secondary" onClick={() => setWalletOpen(true)}>
                Adjust wallet
              </Button>
            }
          >
            <p className="tabular text-[28px] font-bold leading-tight tracking-[-0.3px] text-ink">{formatPrice(customer.walletBalance)}</p>
            <p className="mt-1 text-caption-sm text-muted">Current balance</p>
            <h3 className="mt-5 text-title-sm text-ink">Adjustments made on this page</h3>
            {adjustments.length === 0 ? (
              <p className="mt-1.5 text-body-sm text-muted">None yet. Credits and debits you make appear here with their reason.</p>
            ) : (
              <ul className="mt-2 grid gap-2">
                {adjustments.map((a) => (
                  <li key={a.id} className="rounded-sm bg-surface-soft px-3.5 py-2.5">
                    <p className="tabular flex items-baseline justify-between gap-3 text-title-sm text-ink">
                      <span>{a.kind === 'credit' ? 'Credit' : 'Debit'}</span>
                      <span>
                        {a.kind === 'credit' ? '+' : '-'}
                        {formatPrice(a.amount)}
                      </span>
                    </p>
                    <p className="mt-0.5 text-body-sm text-body">{a.reason}</p>
                    <p className="mt-0.5 text-caption-sm text-muted">
                      {a.by}, {timeAgo(a.at, new Date(now)).toLowerCase()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      {walletOpen ? (
        <WalletDialog
          customer={customer}
          onClose={() => setWalletOpen(false)}
          onDone={(kind, amount, reason) => {
            adjustWallet(customer.id, kind === 'credit' ? amount : -amount);
            setAdjustments((list) => [{ id: list.length + 1, kind, amount, reason, by: staff?.name ?? 'Staff', at: new Date().toISOString() }, ...list]);
            toast(`${formatPrice(amount)} ${kind === 'credit' ? 'credited to' : 'debited from'} ${customer.name}'s wallet`, { tone: 'success' });
            setWalletOpen(false);
          }}
        />
      ) : null}

      <ConfirmDialog
        open={confirmStatus}
        onClose={() => setConfirmStatus(false)}
        title={blocked ? `Unblock ${customer.name}` : `Block ${customer.name}`}
        body={
          blocked
            ? `${first} will be able to sign in and place orders again straight away.`
            : `${first} will not be able to place new orders. Orders already in progress will still be delivered, and the wallet balance of ${formatPrice(customer.walletBalance)} stays on the account. You can unblock the account at any time.`
        }
        confirmLabel={blocked ? 'Unblock customer' : 'Block customer'}
        cancelLabel="Go back"
        destructive={!blocked}
        onConfirm={() => {
          setCustomerStatus(customer.id, blocked ? 'active' : 'blocked');
          toast(blocked ? `${customer.name} unblocked` : `${customer.name} blocked from placing orders`, { tone: blocked ? 'success' : 'default' });
          setConfirmStatus(false);
        }}
      />
    </>
  );
}
