import {
  COUPONS, DEFAULT_SETTINGS, computeBill, formatDate, getProduct, getStore, getVariant, useAddressStore, useCartStore, useOrderStore,
  useWalletStore, type Address, type Bill, type CartLine, type DeliverySlot, type PaymentMethod, type Store,
} from '@freshlyhub/core';
import type { IconName } from '@freshlyhub/ui-native';
import { useMemo } from 'react';

// ---------- Payment methods ----------

const ALL_METHODS: PaymentMethod[] = ['upi', 'card', 'netbanking', 'wallet', 'cod'];

/** Methods the business has switched on, in the order checkout lists them. */
export const PAYMENT_METHODS = ALL_METHODS.filter((m) => DEFAULT_SETTINGS.paymentMethods[m]);

export const PAYMENT_META: Record<PaymentMethod, { icon: IconName; hint: string }> = {
  upi: { icon: 'QrCode', hint: 'Pay with any UPI app or your UPI ID' },
  card: { icon: 'CreditCard', hint: 'Visa, Mastercard and RuPay' },
  netbanking: { icon: 'Bank', hint: 'Pay from your bank account' },
  wallet: { icon: 'Wallet', hint: 'Pay from your wallet balance' },
  cod: { icon: 'Money', hint: 'Pay the delivery partner in cash at the door' },
};

export const isPaymentMethod = (value: unknown): value is PaymentMethod => typeof value === 'string' && (ALL_METHODS as string[]).includes(value);

/** Methods that need the payment-details screen before the order is placed. */
export const needsPaymentStep = (method: PaymentMethod) => method === 'upi' || method === 'card' || method === 'netbanking';

// ---------- Bill for the chosen method ----------

/**
 * The bill as the order will record it. Paying with the wallet charges the whole
 * amount to the wallet, so the separate "use wallet balance" deduction is dropped.
 */
export function useCheckoutBill(method: PaymentMethod | undefined): Bill {
  const lines = useCartStore((s) => s.lines);
  const couponCode = useCartStore((s) => s.couponCode);
  const tip = useCartStore((s) => s.tip);
  const useWallet = useCartStore((s) => s.useWallet);
  const walletBalance = useWalletStore((s) => s.balance);
  const orderCount = useOrderStore((s) => s.orders.length);
  return useMemo(
    () =>
      computeBill({
        lines,
        coupon: COUPONS.find((c) => c.code === couponCode),
        tip,
        useWallet: useWallet && method !== 'wallet',
        walletBalance,
        isFirstOrder: orderCount === 0,
      }),
    [lines, couponCode, tip, useWallet, walletBalance, orderCount, method],
  );
}

/** Same sums as useCheckoutBill, read once outside render (for the moment the order is placed). */
export function checkoutBillNow(method: PaymentMethod): Bill {
  const cart = useCartStore.getState();
  return computeBill({
    lines: cart.lines,
    coupon: COUPONS.find((c) => c.code === cart.couponCode),
    tip: cart.tip,
    useWallet: cart.useWallet && method !== 'wallet',
    walletBalance: useWalletStore.getState().balance,
    isFirstOrder: useOrderStore.getState().orders.length === 0,
  });
}

/** The address an order placed right now would go to. */
export function selectedAddressNow(): Address | undefined {
  const s = useAddressStore.getState();
  return s.addresses.find((a) => a.id === s.selectedId) ?? s.addresses.find((a) => a.isDefault);
}

// ---------- Cart facts ----------

/** Stores the cart's items come from, first item's store first. */
export function cartStores(lines: CartLine[]): Store[] {
  const stores: Store[] = [];
  for (const line of lines) {
    const store = getStore(getProduct(line.productId)?.storeId ?? '');
    if (store && !stores.includes(store)) stores.push(store);
  }
  return stores;
}

/** Delivery time the placed order will carry: its first item's store sets it. */
export function cartEtaMin(lines: CartLine[], fallback: number): number {
  return cartStores(lines)[0]?.etaMin ?? fallback;
}

/** Lines that cannot be delivered: the pack is out of stock or no longer sold. */
export function unavailableLines(lines: CartLine[]): CartLine[] {
  return lines.filter((l) => !getProduct(l.productId) || !getVariant(l.productId, l.variantId)?.inStock);
}

// ---------- Delivery slots ----------

export const INSTANT_SLOT: DeliverySlot = { type: 'instant', label: 'Instant delivery' };

/** Two-hour windows the hubs deliver in. */
const SLOT_START_HOURS = [6, 8, 10, 12, 14, 16, 18, 20];
/** A scheduled slot must start at least this far ahead, so the store has time to pack. */
const SLOT_LEAD_MS = 45 * 60 * 1000;

const hourLabel = (hour: number) => `${hour % 12 || 12} ${hour < 12 || hour === 24 ? 'am' : 'pm'}`;

/** The next few two-hour slots, today first and then tomorrow. */
export function buildSlots(now: Date = new Date(), count = 4): DeliverySlot[] {
  const slots: DeliverySlot[] = [];
  for (let day = 0; day < 3 && slots.length < count; day += 1) {
    for (const hour of SLOT_START_HOURS) {
      if (slots.length >= count) break;
      const start = new Date(now);
      start.setDate(now.getDate() + day);
      start.setHours(hour, 0, 0, 0);
      if (start.getTime() < now.getTime() + SLOT_LEAD_MS) continue;
      const dayLabel = day === 0 ? 'Today' : day === 1 ? 'Tomorrow' : formatDate(start.toISOString());
      slots.push({ type: 'scheduled', label: `${dayLabel}, ${hourLabel(hour)} to ${hourLabel(hour + 2)}`, startsAt: start.toISOString() });
    }
  }
  return slots;
}

// ---------- Route params shared by checkout, pay and processing ----------

export type CheckoutParams = { method?: string; slotType?: string; slotLabel?: string; slotStartsAt?: string };

export function slotToParams(slot: DeliverySlot): Pick<CheckoutParams, 'slotType' | 'slotLabel' | 'slotStartsAt'> {
  return slot.type === 'scheduled' && slot.startsAt ? { slotType: 'scheduled', slotLabel: slot.label, slotStartsAt: slot.startsAt } : { slotType: 'instant' };
}

export function slotFromParams(params: Pick<CheckoutParams, 'slotType' | 'slotLabel' | 'slotStartsAt'>): DeliverySlot {
  if (params.slotType === 'scheduled' && params.slotLabel && params.slotStartsAt) {
    return { type: 'scheduled', label: params.slotLabel, startsAt: params.slotStartsAt };
  }
  return INSTANT_SLOT;
}
