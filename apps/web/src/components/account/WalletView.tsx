'use client';

import { formatDateTime, formatPrice, useWalletStore, type WalletTxn } from '@freshlyhub/core';
import { Button, ButtonLink, Card, Chip, Dialog, EmptyState, Input, Notice, RadioRow, Tabs, useToast } from '@freshlyhub/ui-web';
import { ArrowDownLeft, ArrowUpRight, Plus, Receipt } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import { AccountPage, HIT_AREA, RadioGroup, SectionTitle } from './shared';

const MIN_ADD = 50;
const MAX_ADD = 10000;
const QUICK_AMOUNTS = [100, 200, 500, 1000];
const METHODS = [
  { value: 'UPI', description: 'Pay from any UPI app' },
  { value: 'Card', description: 'Credit or debit card' },
  { value: 'Net banking', description: 'All major Indian banks' },
];

function validateAmount(raw: string): string | undefined {
  if (!raw.trim()) return 'Enter an amount to add.';
  const amount = Number(raw);
  if (!Number.isInteger(amount)) return 'Enter a whole number of rupees, without paise.';
  if (amount < MIN_ADD) return `The smallest amount you can add is ${formatPrice(MIN_ADD)}.`;
  if (amount > MAX_ADD) return `You can add up to ${formatPrice(MAX_ADD)} at a time.`;
  return undefined;
}

function AddMoneyForm({ onDone }: { onDone: () => void }) {
  const toast = useToast();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState(METHODS[0].value);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const valid = !validateAmount(amount);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const problem = validateAmount(amount);
    setError(problem);
    if (problem) return;
    setBusy(true);
    window.setTimeout(() => {
      useWalletStore.getState().addMoney(Number(amount), method);
      toast(`${formatPrice(Number(amount))} added to your wallet.`, { tone: 'success' });
      onDone();
    }, 900);
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div>
        <Input
          label="Amount"
          prefix={'\u20b9'}
          inputMode="numeric"
          autoComplete="off"
          value={amount}
          maxLength={5}
          error={error}
          hint={`Between ${formatPrice(MIN_ADD)} and ${formatPrice(MAX_ADD)}.`}
          onChange={(e) => {
            setAmount(e.target.value.replace(/[^\d]/g, ''));
            setError(undefined);
          }}
        />
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quick amounts">
          {QUICK_AMOUNTS.map((value) => (
            <Chip
              key={value}
              className={HIT_AREA}
              selected={amount === String(value)}
              onClick={() => {
                setAmount(String(value));
                setError(undefined);
              }}
            >
              {formatPrice(value)}
            </Chip>
          ))}
        </div>
      </div>

      <RadioGroup legend="Pay with">
        {METHODS.map((m) => (
          <RadioRow key={m.value} name="wallet-method" value={m.value} label={m.value} description={m.description} checked={method === m.value} onChange={() => setMethod(m.value)} />
        ))}
      </RadioGroup>

      <Notice tone="info">Demo payment. No money moves.</Notice>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onDone} disabled={busy}>
          Not now
        </Button>
        <Button type="submit" loading={busy}>
          {valid ? `Add ${formatPrice(Number(amount))}` : 'Add money'}
        </Button>
      </div>
    </form>
  );
}

type Filter = 'all' | 'credit' | 'debit';

function TxnRow({ txn }: { txn: WalletTxn }) {
  const credit = txn.type === 'credit';
  const Direction = credit ? ArrowDownLeft : ArrowUpRight;
  return (
    <li className="flex items-center gap-3 py-3.5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-soft text-body" aria-hidden="true">
        <Direction className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-title-sm text-ink">{txn.title}</p>
        <p className="tabular mt-0.5 text-caption-sm text-muted">
          {txn.note ? `${txn.note}, ` : ''}
          {formatDateTime(txn.at)}
        </p>
      </div>
      <p className="tabular shrink-0 text-right text-title-sm text-ink">
        <span className="sr-only">{credit ? 'Money in: ' : 'Money out: '}</span>
        <span aria-hidden="true">{credit ? '+' : '\u2212'}</span>
        {formatPrice(txn.amount)}
        <span className="block text-caption-sm font-normal text-muted" aria-hidden="true">
          {credit ? 'Money in' : 'Money out'}
        </span>
      </p>
    </li>
  );
}

function Wallet({ onAdd }: { onAdd: () => void }) {
  const balance = useWalletStore((s) => s.balance);
  const txns = useWalletStore((s) => s.txns);
  const [filter, setFilter] = useState<Filter>('all');
  const shown = filter === 'all' ? txns : txns.filter((t) => t.type === filter);
  const count = (type: WalletTxn['type']) => txns.filter((t) => t.type === type).length;

  return (
    <div className="flex flex-col gap-8">
      <Card as="section" className="flex flex-wrap items-end justify-between gap-4 p-5">
        <div>
          <p className="text-caption text-muted">Wallet balance</p>
          <p className="tabular text-eta text-ink">{formatPrice(balance)}</p>
          <p className="mt-1 text-body-sm text-muted">Wallet money does not expire. Refunds and referral rewards land here.</p>
        </div>
        <Button size="lg" onClick={onAdd} icon={<Plus weight="bold" className="size-5" aria-hidden="true" />}>
          Add money
        </Button>
      </Card>

      <section aria-labelledby="wallet-history">
        <SectionTitle id="wallet-history">Transactions</SectionTitle>
        <Tabs<Filter>
          className="mt-2"
          label="Filter transactions"
          value={filter}
          onChange={setFilter}
          items={[
            { value: 'all', label: 'All', count: txns.length },
            { value: 'credit', label: 'Money in', count: count('credit') },
            { value: 'debit', label: 'Money out', count: count('debit') },
          ]}
        />
        <div role="tabpanel" aria-label={filter === 'all' ? 'All transactions' : filter === 'credit' ? 'Money in' : 'Money out'}>
          {shown.length === 0 ? (
            txns.length === 0 ? (
              <EmptyState icon={<Receipt />} title="No transactions yet" body="Add money, or pay for an order with your wallet, and it will be listed here." action={<Button onClick={onAdd}>Add money</Button>} />
            ) : (
              <EmptyState icon={<Receipt />} title={filter === 'credit' ? 'No money added yet' : 'Nothing spent yet'} body={filter === 'credit' ? 'Top-ups, refunds and rewards will be listed here.' : 'Wallet payments for orders will be listed here.'} action={filter === 'debit' ? <ButtonLink href="/shop">Browse the shop</ButtonLink> : <Button onClick={onAdd}>Add money</Button>} />
            )
          ) : (
            <ul className="divide-y divide-hairline-soft">
              {shown.map((txn) => (
                <TxnRow key={txn.id} txn={txn} />
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

export function WalletView() {
  const [adding, setAdding] = useState(false);
  return (
    <AccountPage title="Wallet" description="Pay in one tap at checkout. Refunds arrive here first." rows={4}>
      <Wallet onAdd={() => setAdding(true)} />
      <Dialog open={adding} onClose={() => setAdding(false)} title="Add money to wallet" description="The money is available as soon as the payment goes through.">
        {adding ? <AddMoneyForm onDone={() => setAdding(false)} /> : null}
      </Dialog>
    </AccountPage>
  );
}
