'use client';

import {
  COUPONS, PAYMENT_LABELS, computeBill, findServiceArea, formatPhone, formatPrice, getProduct, getStore, getVariant, pluralize, useAddressStore,
  useAppStore, useAuthStore, useCartStore, useDeliveryContext, useOrderStore, useWalletStore, type Address, type DeliverySlot, type PaymentMethod,
} from '@freshlyhub/core';
import { Badge, Button, ButtonLink, Card, EmptyState, Input, Notice, RadioRow, Select, Spinner, cn } from '@freshlyhub/ui-web';
import { Basket, CheckCircle, Plus } from '@phosphor-icons/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AddressFormDialog } from '../AddressFormDialog';
import { BillSummary, useCheckoutBlocker } from '../cart';
import {
  BANKS, INSTANT_SLOT, PAYMENT_HINT, PAYMENT_METHODS, buildSlots, cardBrand, cardDigits, formatCardNumber, formatExpiry, validateCardName,
  validateCardNumber, validateCvv, validateExpiry, validateUpiId,
} from '../checkout-utils';
import { LoginGate } from '../LoginGate';
import { CONTAINER, PageHeading } from '../ui';

const PROCESSING_MS = 2000;

export function CheckoutView() {
  return (
    <div className={cn(CONTAINER, 'py-6 md:py-8')}>
      <PageHeading title="Checkout" crumbs={[{ label: 'Home', href: '/shop' }, { label: 'Cart', href: '/cart' }, { label: 'Checkout' }]} />
      <LoginGate title="Sign in to check out" body="Your cart is saved. Sign in with your mobile number to choose an address and pay.">
        <CheckoutGate />
      </LoginGate>
    </div>
  );
}

/** Rendered only once the saved session has loaded and the visitor is signed in. */
function CheckoutGate() {
  const empty = useCartStore((s) => s.lines.length === 0);
  const [placed, setPlaced] = useState(false);

  if (placed) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center" role="status">
        <Spinner className="size-6 text-primary" />
        <p className="text-title-md text-ink">Order placed. Opening your order.</p>
      </div>
    );
  }
  if (empty) {
    return (
      <EmptyState
        icon={<Basket aria-hidden="true" />}
        title="There is nothing to check out"
        body="Your cart is empty. Add a few items and come back."
        action={<ButtonLink href="/shop">Start shopping</ButtonLink>}
      />
    );
  }
  return <CheckoutForm onPlaced={() => setPlaced(true)} />;
}

type SlotChoice = 'instant' | number;
type Phase = 'form' | 'processing';

interface Errors {
  address?: string;
  slot?: string;
  method?: string;
  upi?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  cardName?: string;
  bank?: string;
}

const addressTitle = (a: Address) => (a.label === 'home' ? 'Home' : a.label === 'work' ? 'Work' : 'Other');

function CheckoutForm({ onPlaced }: { onPlaced: () => void }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const addresses = useAddressStore((s) => s.addresses);
  const selectedId = useAddressStore((s) => s.selectedId);
  const selectAddress = useAddressStore((s) => s.select);
  const lines = useCartStore((s) => s.lines);
  const couponCode = useCartStore((s) => s.couponCode);
  const tip = useCartStore((s) => s.tip);
  const cartUsesWallet = useCartStore((s) => s.useWallet);
  const balance = useWalletStore((s) => s.balance);
  const orderCount = useOrderStore((s) => s.orders.length);
  const placeOrder = useOrderStore((s) => s.placeOrder);
  const delivery = useDeliveryContext();
  const blocker = useCheckoutBlocker();

  // Address
  const [addressId, setAddressId] = useState<string | undefined>(() => selectedId ?? addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id);
  const [addressDialog, setAddressDialog] = useState<{ open: boolean; address?: Address }>({ open: false });
  const address = addresses.find((a) => a.id === addressId);

  // Time
  const [slots] = useState<DeliverySlot[]>(() => buildSlots());
  const firstStore = getStore(getProduct(lines[0]?.productId ?? '')?.storeId ?? '') ?? delivery.store;
  const [slotChoice, setSlotChoice] = useState<SlotChoice>(() => (firstStore.isOpen ? 'instant' : 0));
  const slot = slotChoice === 'instant' ? INSTANT_SLOT : slots[slotChoice];

  // Payment
  const [method, setMethod] = useState<PaymentMethod>(PAYMENT_METHODS[0] ?? 'cod');
  const [upi, setUpi] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [bank, setBank] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [phase, setPhase] = useState<Phase>('form');
  const [failure, setFailure] = useState<string>();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Bills: what the order costs with and without the "use wallet balance" option from the cart.
  const billInput = { lines, coupon: COUPONS.find((c) => c.code === couponCode), tip, walletBalance: balance, isFirstOrder: orderCount === 0 };
  const fullBill = computeBill({ ...billInput, useWallet: false });
  const splitBill = computeBill({ ...billInput, useWallet: cartUsesWallet });
  // When the wallet option already covers everything there is nothing left to choose: the wallet pays.
  const covered = cartUsesWallet && splitBill.total === 0;
  const payMethod: PaymentMethod = covered ? 'wallet' : method;
  const bill = payMethod === 'wallet' ? fullBill : splitBill;
  const walletShort = Math.max(0, fullBill.total - balance);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!address) e.address = addresses.length ? 'Choose a delivery address.' : 'Add a delivery address to continue.';
    else if (!findServiceArea(address.pincode)) e.address = `We do not deliver to ${address.area}, ${address.pincode} yet. Choose or add an address in an area we serve.`;
    if (slotChoice === 'instant' && !firstStore.isOpen) e.slot = `${firstStore.name} is closed and opens at ${firstStore.opensAt}. Choose a later slot.`;
    else if (!slot) e.slot = 'Choose a delivery time.';
    if (!covered) {
      if (method === 'upi') e.upi = validateUpiId(upi);
      else if (method === 'card') {
        e.cardNumber = validateCardNumber(card.number);
        e.expiry = validateExpiry(card.expiry);
        e.cvv = validateCvv(card.cvv, card.number);
        e.cardName = validateCardName(card.name);
      } else if (method === 'netbanking' && !bank) e.bank = 'Choose your bank.';
      else if (method === 'wallet' && walletShort > 0) e.method = `Your wallet has ${formatPrice(balance)}, which is ${formatPrice(walletShort)} short for this order. Choose another way to pay.`;
    }
    return e;
  };
  const errors: Errors = submitted ? validate() : {};
  const paymentInvalid = (e: Errors) => !!(e.method || e.upi || e.cardNumber || e.expiry || e.cvv || e.cardName || e.bank);
  const processing = phase === 'processing';

  const pay = () => {
    if (processing || !address || !slot) return;
    setFailure(undefined);
    setPhase('processing');
    // Stands in for the payment gateway round trip.
    timer.current = window.setTimeout(() => {
      const mode = useAppStore.getState().networkMode;
      if (mode === 'offline' || mode === 'error') {
        setPhase('form');
        setFailure(
          mode === 'offline'
            ? 'You are offline, so the payment did not go through. Your cart is untouched and no money was taken. Check your connection and try again.'
            : 'The payment did not go through because of a problem on our side. Your cart is untouched and no money was taken. Try again in a moment.',
        );
        return;
      }
      selectAddress(address.id);
      const order = placeOrder({ address, paymentMethod: payMethod, slot });
      if (!order) {
        setPhase('form');
        setFailure('We could not place the order because your cart is empty. Add items and try again.');
        return;
      }
      onPlaced();
      router.replace(`/order-placed/${order.id}`);
    }, PROCESSING_MS);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (processing || blocker) return;
    setSubmitted(true);
    const found = validate();
    const firstProblem = found.address ? 'address' : found.slot ? 'slot' : paymentInvalid(found) ? 'payment' : undefined;
    if (firstProblem) {
      const section = document.getElementById(`checkout-${firstProblem}`);
      section?.scrollIntoView({ block: 'start' });
      section?.focus({ preventScroll: true });
      // The inline errors appear on the next paint; move to the first field that needs fixing.
      requestAnimationFrame(() => section?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus({ preventScroll: true }));
      return;
    }
    pay();
  };

  const fillTestCard = () => {
    const year = (new Date().getFullYear() + 3) % 100;
    setCard({ number: '4111 1111 1111 1111', expiry: `12/${String(year).padStart(2, '0')}`, cvv: '123', name: user?.name || 'Test Customer' });
  };

  const payLabel = payMethod === 'cod' ? `Place order, pay ${formatPrice(bill.total)} on delivery` : payMethod === 'wallet' ? `Pay ${formatPrice(bill.total)} from wallet` : `Pay ${formatPrice(bill.total)}`;

  return (
    <>
      <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10">
        <fieldset disabled={processing} className="flex min-w-0 flex-col gap-5">
          {blocker ? (
            <Notice
              tone="warning"
              action={
                <Link href="/cart" className="shrink-0 font-semibold underline underline-offset-2">
                  Edit cart
                </Link>
              }
            >
              {blocker}
            </Notice>
          ) : null}

          {/* 1. Address */}
          <Step id="checkout-address" number={1} title="Delivery address" error={errors.address}>
            {addresses.length === 0 ? (
              <p className="mb-3 text-body-sm text-muted">You have no saved addresses yet. Add where this order should go.</p>
            ) : (
              <div className="mb-3 flex flex-col gap-2.5" role="radiogroup" aria-label="Delivery address">
                {addresses.map((a) => (
                  <div key={a.id} className="relative">
                    <RadioRow
                      name="address"
                      className="pr-[72px]"
                      checked={a.id === addressId}
                      onChange={() => setAddressId(a.id)}
                      label={
                        <span className="flex flex-wrap items-center gap-2">
                          {addressTitle(a)}
                          {a.isDefault ? <Badge>Default</Badge> : null}
                          {!findServiceArea(a.pincode) ? <Badge tone="error">Outside our delivery area</Badge> : null}
                        </span>
                      }
                      description={
                        <>
                          <span className="block">
                            {[a.line1, a.line2, a.area].filter(Boolean).join(', ')}, {a.city} {a.pincode}
                          </span>
                          {a.landmark ? <span className="block">Landmark: {a.landmark}</span> : null}
                          <span className="tabular block">
                            {a.name}, {formatPhone(a.phone)}
                          </span>
                        </>
                      }
                    />
                    <Button variant="ghost" size="sm" className="absolute right-2 top-2.5" onClick={() => setAddressDialog({ open: true, address: a })} aria-label={`Edit ${addressTitle(a)} address, ${a.line1}`}>
                      Edit
                    </Button>
                  </div>
                ))}
              </div>
            )}
            <Button variant="secondary" icon={<Plus className="size-4" weight="bold" aria-hidden="true" />} onClick={() => setAddressDialog({ open: true })}>
              Add a new address
            </Button>
          </Step>

          {/* 2. Time */}
          <Step id="checkout-slot" number={2} title="Delivery time" error={errors.slot}>
            <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Delivery time">
              <RadioRow
                name="slot"
                className="sm:col-span-2"
                checked={slotChoice === 'instant'}
                disabled={!firstStore.isOpen}
                onChange={() => setSlotChoice('instant')}
                label={firstStore.isOpen ? `Instant, in about ${firstStore.etaMin} min` : 'Instant delivery is not available'}
                description={firstStore.isOpen ? `Packed at ${firstStore.name} as soon as you pay.` : `${firstStore.name} is closed and opens at ${firstStore.opensAt}.`}
              />
              {slots.map((s, i) => (
                <RadioRow key={s.startsAt ?? s.label} name="slot" checked={slotChoice === i} onChange={() => setSlotChoice(i)} label={s.label} description="Two-hour slot" />
              ))}
            </div>
          </Step>

          {/* 3. Payment */}
          <Step id="checkout-payment" number={3} title="Payment" error={errors.method}>
            <Notice tone="info" className="mb-3">
              Demo payment. No money moves and nothing you type is stored or sent.
            </Notice>
            {covered ? (
              <p className="flex items-start gap-2 text-body-sm text-body">
                <CheckCircle className="mt-0.5 size-4 shrink-0 text-primary" weight="fill" aria-hidden="true" />
                Your wallet balance of {formatPrice(balance)} covers this order, so there is nothing else to pay.
              </p>
            ) : (
              <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Payment method">
                {PAYMENT_METHODS.map((m) => {
                  const walletBlocked = m === 'wallet' && walletShort > 0;
                  return (
                    <div key={m}>
                      <RadioRow
                        name="payment"
                        checked={method === m}
                        disabled={walletBlocked}
                        onChange={() => setMethod(m)}
                        className={walletBlocked ? 'cursor-not-allowed opacity-70' : undefined}
                        label={PAYMENT_LABELS[m]}
                        description={
                          m === 'wallet'
                            ? walletBlocked
                              ? `Not available: your balance is ${formatPrice(balance)}, which is ${formatPrice(walletShort)} short for this order.`
                              : `Balance ${formatPrice(balance)}`
                            : PAYMENT_HINT[m]
                        }
                      />
                      {method === m && m === 'upi' ? (
                        <MethodPanel>
                          <Input
                            label="UPI ID"
                            value={upi}
                            onChange={(e) => setUpi(e.target.value.trim())}
                            error={errors.upi}
                            placeholder="name@bank"
                            autoComplete="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            inputMode="email"
                            hint="For this demo, any ID shaped like name@bank works."
                          />
                        </MethodPanel>
                      ) : null}
                      {method === m && m === 'card' ? (
                        <MethodPanel>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                              className="sm:col-span-2"
                              label="Card number"
                              value={card.number}
                              onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                              error={errors.cardNumber}
                              inputMode="numeric"
                              autoComplete="off"
                              placeholder="0000 0000 0000 0000"
                              inputClassName="tabular"
                              hint={cardBrand(card.number) ? `${cardBrand(card.number)} card` : 'Do not enter a real card. Use the test card below.'}
                            />
                            <Input
                              label="Expiry (MM/YY)"
                              value={card.expiry}
                              onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                              error={errors.expiry}
                              inputMode="numeric"
                              autoComplete="off"
                              placeholder="MM/YY"
                              inputClassName="tabular"
                            />
                            <Input
                              label="CVV"
                              type="password"
                              value={card.cvv}
                              onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                              error={errors.cvv}
                              inputMode="numeric"
                              autoComplete="off"
                              inputClassName="tabular"
                            />
                            <Input className="sm:col-span-2" label="Name on card" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} error={errors.cardName} autoComplete="off" maxLength={40} />
                          </div>
                          <Button variant="ghost" size="sm" className="mt-3" onClick={fillTestCard} disabled={cardDigits(card.number) === '4111111111111111'}>
                            Fill in the test card
                          </Button>
                        </MethodPanel>
                      ) : null}
                      {method === m && m === 'netbanking' ? (
                        <MethodPanel>
                          <Select label="Bank" value={bank} onChange={(e) => setBank(e.target.value)} error={errors.bank}>
                            <option value="">Choose your bank</option>
                            {BANKS.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </Select>
                        </MethodPanel>
                      ) : null}
                      {method === m && m === 'cod' ? (
                        <MethodPanel>
                          <p className="text-body-sm text-body">Keep {formatPrice(splitBill.total)} ready in cash for the delivery partner.</p>
                        </MethodPanel>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </Step>
        </fieldset>

        {/* Summary */}
        <aside aria-label="Order summary" className="lg:sticky lg:top-[96px] lg:self-start">
          <Card className="p-5">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="text-display-sm text-ink">Order summary</h2>
              <Link href="/cart" className="text-title-sm text-primary underline-offset-2 hover:underline">
                Edit cart
              </Link>
            </div>
            <ul className="mb-3 flex max-h-[260px] flex-col divide-y divide-hairline-soft overflow-y-auto" aria-label={pluralize(bill.itemCount, 'item')}>
              {lines.map((line) => {
                const product = getProduct(line.productId);
                const variant = getVariant(line.productId, line.variantId);
                if (!product || !variant) return null;
                return (
                  <li key={`${line.productId}:${line.variantId}`} className="flex items-start justify-between gap-3 py-2.5 text-body-sm">
                    <span className="min-w-0">
                      <span className="block text-ink">{product.name}</span>
                      <span className="tabular block text-caption-sm text-muted">
                        {variant.label}, quantity {line.qty}
                      </span>
                    </span>
                    <span className="tabular shrink-0 text-ink">{formatPrice(variant.price * line.qty)}</span>
                  </li>
                );
              })}
            </ul>
            <dl className="mb-3 rounded-sm bg-surface-soft px-3 py-2.5 text-caption text-body">
              <div className="flex gap-2">
                <dt className="shrink-0 text-muted">Deliver to</dt>
                <dd className="min-w-0 truncate text-ink">{address ? `${addressTitle(address)}, ${address.line1}, ${address.area}` : 'No address chosen yet'}</dd>
              </div>
              <div className="mt-1 flex gap-2">
                <dt className="shrink-0 text-muted">When</dt>
                <dd className="text-ink">{slot ? (slot.type === 'instant' ? `In about ${firstStore.etaMin} min` : slot.label) : 'No time chosen yet'}</dd>
              </div>
            </dl>
            <BillSummary bill={bill} couponCode={couponCode} totalLabel={payMethod === 'cod' ? 'To pay on delivery' : 'To pay now'} />

            {failure ? (
              <Notice tone="error" className="mt-4">
                {failure}
              </Notice>
            ) : null}
            {submitted && !failure && (errors.address || errors.slot || paymentInvalid(errors)) ? (
              <Notice tone="error" className="mt-4">
                Some details above need fixing before you can pay.
              </Notice>
            ) : null}

            <Button type="submit" size="lg" block className="mt-4 h-auto! min-h-[52px] py-2.5 whitespace-normal!" loading={processing} disabled={!!blocker}>
              {processing ? (payMethod === 'cod' ? 'Placing your order' : 'Processing payment') : failure ? 'Try again' : payLabel}
            </Button>
            <p className="mt-2.5 text-center text-caption-sm text-muted" role="status">
              {processing ? 'This takes a couple of seconds. Keep this page open.' : failure ? payLabel : 'Demo payment. No money moves.'}
            </p>
          </Card>
        </aside>
      </form>

      <AddressFormDialog
        open={addressDialog.open}
        address={addressDialog.address}
        onClose={() => setAddressDialog((d) => ({ ...d, open: false }))}
        onSaved={(saved) => setAddressId(saved.id)}
      />
    </>
  );
}

function Step({ id, number, title, error, children }: { id: string; number: number; title: string; error?: string; children: ReactNode }) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className={cn('scroll-mt-28 rounded-md border bg-surface-card p-4 outline-none md:p-5', error ? 'border-error' : 'border-hairline')}>
      <div className="mb-3 flex items-center gap-3">
        <span className="tabular flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-caption font-semibold text-canvas" aria-hidden="true">
          {number}
        </span>
        <h2 id={`${id}-title`} className="text-display-sm text-ink">
          <span className="sr-only">Step {number}: </span>
          {title}
        </h2>
      </div>
      {error ? (
        <p role="alert" className="mb-3 text-body-sm text-error">
          {error}
        </p>
      ) : null}
      {children}
    </section>
  );
}

function MethodPanel({ children }: { children: ReactNode }) {
  return <div className="mt-2 rounded-md bg-surface-soft p-4">{children}</div>;
}
