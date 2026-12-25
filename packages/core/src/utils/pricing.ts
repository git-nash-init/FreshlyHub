import { getProduct, getVariant } from '../data/catalog';
import type { Bill, BusinessSettings, CartLine, Coupon, PaymentMethod } from '../types';

export const DEFAULT_SETTINGS: BusinessSettings = {
  deliveryFee: 25,
  freeDeliveryAbove: 199,
  handlingFee: 4,
  smallCartBelow: 99,
  smallCartFee: 20,
  minOrderValue: 49,
  pointsPerRupee: 0.1,
  rupeesPerHundredPoints: 10,
  referralReward: 75,
  maintenanceMode: false,
  minAppVersion: '2.0.0',
  paymentMethods: { upi: true, card: true, netbanking: true, wallet: true, cod: true },
  supportPhone: '1800 000 0000',
  supportEmail: 'help@freshlyhub.example',
};

export interface CouponCheck {
  ok: boolean;
  /** Plain reason shown under the coupon field when it cannot be applied. */
  reason?: string;
  discount: number;
  freeDelivery: boolean;
}

export function checkCoupon(coupon: Coupon | undefined, itemTotal: number, opts: { isFirstOrder?: boolean; now?: Date } = {}): CouponCheck {
  const none = { ok: false, discount: 0, freeDelivery: false };
  if (!coupon) return { ...none, reason: 'That code is not valid. Check the spelling and try again.' };
  const now = opts.now ?? new Date();
  if (new Date(coupon.expiresAt + 'T23:59:59') < now) return { ...none, reason: `${coupon.code} expired on ${coupon.expiresAt}.` };
  if (coupon.firstOrderOnly && opts.isFirstOrder === false) return { ...none, reason: `${coupon.code} works on your first order only.` };
  if (itemTotal < coupon.minOrder) {
    return { ...none, reason: `Add \u20b9${coupon.minOrder - itemTotal} more to use ${coupon.code}.` };
  }
  if (coupon.type === 'free_delivery') return { ok: true, discount: 0, freeDelivery: true };
  const raw = coupon.type === 'flat' ? coupon.value : Math.round((itemTotal * coupon.value) / 100);
  const discount = Math.min(raw, coupon.maxDiscount ?? raw, itemTotal);
  return { ok: true, discount, freeDelivery: false };
}

export interface BillInput {
  lines: CartLine[];
  coupon?: Coupon;
  tip?: number;
  useWallet?: boolean;
  walletBalance?: number;
  isFirstOrder?: boolean;
  settings?: BusinessSettings;
}

export function computeBill(input: BillInput): Bill {
  const s = input.settings ?? DEFAULT_SETTINGS;
  let itemTotal = 0;
  let mrpTotal = 0;
  let itemCount = 0;
  for (const line of input.lines) {
    const variant = getVariant(line.productId, line.variantId);
    if (!variant || !getProduct(line.productId)) continue;
    itemTotal += variant.price * line.qty;
    mrpTotal += variant.mrp * line.qty;
    itemCount += line.qty;
  }
  const empty = itemCount === 0;
  const coupon = input.coupon ? checkCoupon(input.coupon, itemTotal, { isFirstOrder: input.isFirstOrder }) : undefined;
  const couponDiscount = coupon?.ok ? coupon.discount : 0;
  const waived = !empty && (itemTotal >= s.freeDeliveryAbove || !!coupon?.freeDelivery);
  const deliveryFee = empty || waived ? 0 : s.deliveryFee;
  const handlingFee = empty ? 0 : s.handlingFee;
  const smallCartFee = !empty && itemTotal < s.smallCartBelow ? s.smallCartFee : 0;
  const tip = empty ? 0 : (input.tip ?? 0);
  const beforeWallet = Math.max(0, itemTotal - couponDiscount + deliveryFee + handlingFee + smallCartFee + tip);
  const walletUsed = input.useWallet ? Math.min(input.walletBalance ?? 0, beforeWallet) : 0;
  const productSavings = Math.max(0, mrpTotal - itemTotal);
  return {
    itemCount,
    itemTotal,
    mrpTotal,
    productSavings,
    couponDiscount,
    deliveryFee,
    deliveryFeeWaived: waived,
    handlingFee,
    smallCartFee,
    tip,
    walletUsed,
    total: beforeWallet - walletUsed,
    totalSavings: productSavings + couponDiscount + (waived ? s.deliveryFee : 0),
    freeDeliveryGap: empty || waived ? 0 : Math.max(0, s.freeDeliveryAbove - itemTotal),
  };
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  upi: 'UPI',
  card: 'Credit or debit card',
  netbanking: 'Net banking',
  wallet: 'FreshlyHub wallet',
  cod: 'Cash on delivery',
};
