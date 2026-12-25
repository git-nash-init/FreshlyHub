'use client';

import {
  DELIVERY_INSTRUCTIONS, TIP_OPTIONS, api, formatPrice, pluralize, useAuthStore, useCartBill, useCartStore, useDeliveryContext, useQuery,
  useWalletStore, type SubstitutionPreference,
} from '@freshlyhub/core';
import { Button, ButtonLink, Card, Checkbox, Chip, EmptyState, Input, Notice, RadioRow, Skeleton, Textarea, cn, useHydrated } from '@freshlyhub/ui-web';
import { Basket } from '@phosphor-icons/react';
import Link from 'next/link';
import { useState } from 'react';
import { BillSummary, CartLines, CouponBox, FreeDeliveryProgress, MissedSuggestions, useCheckoutBlocker } from '../cart';
import { ProductRail } from '../Rail';
import { CONTAINER, PageHeading } from '../ui';

const CRUMBS = [{ label: 'Home', href: '/shop' }, { label: 'Cart' }];

export function CartView() {
  const hydrated = useHydrated();
  const empty = useCartStore((s) => s.lines.length === 0);

  if (!hydrated) {
    return (
      <div className={cn(CONTAINER, 'py-6 md:py-8')} aria-busy="true">
        <PageHeading title="Your cart" crumbs={CRUMBS} />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10" aria-hidden="true">
          <div className="flex flex-col gap-4">
            <Skeleton className="h-[72px] rounded-md" />
            <Skeleton className="h-20 rounded-md" />
            <Skeleton className="h-20 rounded-md" />
            <Skeleton className="h-20 rounded-md" />
          </div>
          <Skeleton className="h-[320px] rounded-md" />
        </div>
      </div>
    );
  }
  return empty ? <EmptyCart /> : <FilledCart />;
}

function EmptyCart() {
  const bestsellers = useQuery(() => api.products({ tag: 'bestseller' }), []);
  return (
    <div className={cn(CONTAINER, 'py-6 md:py-8')}>
      <PageHeading title="Your cart" crumbs={CRUMBS} />
      <EmptyState
        icon={<Basket aria-hidden="true" />}
        title="Your cart is empty"
        body="Add vegetables, fish, dairy or anything else you need today."
        action={<ButtonLink href="/shop">Start shopping</ButtonLink>}
      />
      {bestsellers.status === 'error' ? null : (
        <ProductRail className="mt-6" title="Bestsellers" subtitle="What Guwahati is ordering this week" href="/products?tag=bestseller&title=Bestsellers" products={bestsellers.data?.slice(0, 12)} />
      )}
    </div>
  );
}

function FilledCart() {
  const bill = useCartBill();
  const couponCode = useCartStore((s) => s.couponCode);
  const signedIn = useAuthStore((s) => !!s.user);
  const { etaMin, areaName, serviceable } = useDeliveryContext();
  const blocker = useCheckoutBlocker();

  return (
    <div className={cn(CONTAINER, 'py-6 md:py-8')}>
      <PageHeading title="Your cart" intro={`${pluralize(bill.itemCount, 'item')}${serviceable && areaName ? `, delivery in ${etaMin} min to ${areaName}` : ''}`} crumbs={CRUMBS} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10">
        <div className="flex min-w-0 flex-col gap-8">
          <FreeDeliveryProgress bill={bill} />
          <section aria-labelledby="cart-items">
            <h2 id="cart-items" className="sr-only">
              Items
            </h2>
            <CartLines />
          </section>
          <MissedSuggestions />
          <SubstitutionSection />
          <InstructionsSection />
          <TipSection />
        </div>

        <aside aria-label="Offers and bill" className="flex flex-col gap-5 lg:sticky lg:top-[96px] lg:self-start">
          <Card as="section" className="p-5">
            <h2 className="mb-3 text-display-sm text-ink">Offers</h2>
            <CouponBox />
            <WalletToggle />
          </Card>
          <Card as="section" className="p-5">
            <h2 className="mb-2 text-display-sm text-ink">Bill summary</h2>
            <BillSummary bill={bill} couponCode={couponCode} />
            {blocker ? (
              <Notice tone="warning" className="mt-4">
                {blocker}
              </Notice>
            ) : null}
            {blocker ? (
              <Button size="lg" block className="mt-4" disabled>
                Proceed to checkout
              </Button>
            ) : (
              <ButtonLink href={signedIn ? '/checkout' : '/login?next=%2Fcheckout'} size="lg" block className="mt-4">
                {signedIn ? 'Proceed to checkout' : 'Sign in to check out'}
              </ButtonLink>
            )}
            <p className="mt-3 text-caption-sm text-muted">
              You can cancel free of charge until the store starts packing.{' '}
              <Link href="/legal/cancellation" className="text-primary underline underline-offset-2">
                Read the cancellation policy
              </Link>
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}

// ---------- Substitution ----------

const SUBSTITUTIONS: { value: SubstitutionPreference; title: string; detail: string }[] = [
  { value: 'best_match', title: 'Replace with the closest match', detail: 'We pick the nearest brand or size at the same price or lower.' },
  { value: 'call_me', title: 'Call me first', detail: 'The store calls you before replacing anything.' },
  { value: 'refund', title: 'Do not replace', detail: 'We leave the item out and refund it.' },
];

function SubstitutionSection() {
  const substitution = useCartStore((s) => s.substitution);
  const setSubstitution = useCartStore((s) => s.setSubstitution);
  return (
    <fieldset className="min-w-0">
      <legend className="text-display-sm text-ink">If an item runs out</legend>
      <p className="mb-3 mt-0.5 text-body-sm text-muted">Stock can change between your order and packing.</p>
      <div className="grid gap-2.5 md:grid-cols-3">
        {SUBSTITUTIONS.map((option) => (
          <RadioRow key={option.value} name="substitution" label={option.title} description={option.detail} checked={substitution === option.value} onChange={() => setSubstitution(option.value)} />
        ))}
      </div>
    </fieldset>
  );
}

// ---------- Instructions and note ----------

const NOTE_LIMIT = 200;

function InstructionsSection() {
  const instructions = useCartStore((s) => s.instructions);
  const toggle = useCartStore((s) => s.toggleInstruction);
  const note = useCartStore((s) => s.note);
  const setNote = useCartStore((s) => s.setNote);
  return (
    <section aria-labelledby="cart-instructions">
      <h2 id="cart-instructions" className="text-display-sm text-ink">
        Delivery instructions
      </h2>
      <p className="mb-3 mt-0.5 text-body-sm text-muted">Choose any that apply.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby="cart-instructions">
        {DELIVERY_INSTRUCTIONS.map((instruction) => (
          <Chip key={instruction} selected={instructions.includes(instruction)} onClick={() => toggle(instruction)} className="max-md:h-11!">
            {instruction}
          </Chip>
        ))}
      </div>
      <Textarea
        className="mt-4"
        label="Note for the store or delivery partner (optional)"
        rows={3}
        maxLength={NOTE_LIMIT}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="For example: ripe bananas please, or the gate code"
        hint={`${note.length} of ${NOTE_LIMIT} characters`}
      />
    </section>
  );
}

// ---------- Tip ----------

const MAX_TIP = 500;

function TipSection() {
  const tip = useCartStore((s) => s.tip);
  const setTip = useCartStore((s) => s.setTip);
  const [customOpen, setCustomOpen] = useState(() => tip > 0 && !TIP_OPTIONS.includes(tip));
  const [custom, setCustom] = useState(() => (tip > 0 && !TIP_OPTIONS.includes(tip) ? String(tip) : ''));
  const [error, setError] = useState<string>();

  const changeCustom = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    setCustom(digits);
    if (!digits) {
      setError(undefined);
      setTip(0);
      return;
    }
    const amount = Number(digits);
    if (amount < 1 || amount > MAX_TIP) {
      setError(`Enter a tip between ${formatPrice(1)} and ${formatPrice(MAX_TIP)}, or leave it empty.`);
      setTip(0);
      return;
    }
    setError(undefined);
    setTip(amount);
  };

  return (
    <section aria-labelledby="cart-tip">
      <h2 id="cart-tip" className="text-display-sm text-ink">
        Tip your delivery partner
      </h2>
      <p className="mb-3 mt-0.5 text-body-sm text-muted">Optional. The whole amount goes to them. Press an amount again to remove it.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby="cart-tip">
        {TIP_OPTIONS.map((amount) => (
          <Chip
            key={amount}
            selected={!customOpen && tip === amount}
            className="tabular max-md:h-11!"
            onClick={() => {
              setCustomOpen(false);
              setCustom('');
              setError(undefined);
              setTip(!customOpen && tip === amount ? 0 : amount);
            }}
          >
            {formatPrice(amount)}
          </Chip>
        ))}
        <Chip
          selected={customOpen}
          className="max-md:h-11!"
          onClick={() => {
            setCustomOpen((open) => !open);
            setCustom('');
            setError(undefined);
            setTip(0);
          }}
        >
          Other amount
        </Chip>
      </div>
      {customOpen ? (
        <Input className="mt-3 max-w-[220px]" label="Tip amount" prefix={'\u20b9'} value={custom} onChange={(e) => changeCustom(e.target.value)} inputMode="numeric" autoComplete="off" error={error} />
      ) : null}
    </section>
  );
}

// ---------- Wallet ----------

function WalletToggle() {
  const signedIn = useAuthStore((s) => !!s.user);
  const balance = useWalletStore((s) => s.balance);
  const useWallet = useCartStore((s) => s.useWallet);
  const setUseWallet = useCartStore((s) => s.setUseWallet);
  const bill = useCartBill();
  if (!signedIn || balance <= 0) return null;
  return (
    <div className="mt-3 border-t border-hairline-soft pt-2">
      <Checkbox
        checked={useWallet}
        onChange={(e) => setUseWallet(e.target.checked)}
        label={
          <>
            <span className="block text-title-sm text-ink">Use wallet balance</span>
            <span className="tabular block text-caption-sm text-muted">
              {useWallet ? `${formatPrice(bill.walletUsed)} of your ${formatPrice(balance)} will be used` : `You have ${formatPrice(balance)}`}
            </span>
          </>
        }
      />
    </div>
  );
}
