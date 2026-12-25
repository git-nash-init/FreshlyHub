import { DEFAULT_SETTINGS, formatDate, type DeliverySlot, type PaymentMethod } from '@freshlyhub/core';

// ---------- Payment methods ----------

const ALL_METHODS: PaymentMethod[] = ['upi', 'card', 'netbanking', 'wallet', 'cod'];

/** Methods the business has switched on, in the order checkout lists them. */
export const PAYMENT_METHODS = ALL_METHODS.filter((m) => DEFAULT_SETTINGS.paymentMethods[m]);

export const PAYMENT_HINT: Record<PaymentMethod, string> = {
  upi: 'Pay with your UPI ID from any UPI app',
  card: 'Visa, Mastercard and RuPay',
  netbanking: 'Pay from your bank account',
  wallet: 'Pay from your FreshlyHub wallet balance',
  cod: 'Pay the delivery partner in cash at the door',
};

/** Generic bank list for the demo net banking form. */
export const BANKS = [
  'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank', 'Bank of Baroda', 'UCO Bank',
  'Assam Gramin Vikash Bank',
];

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

// ---------- Demo payment forms. Nothing here talks to a payment service. ----------

export function validateUpiId(value: string): string | undefined {
  const id = value.trim();
  if (!id) return 'Enter your UPI ID.';
  if (!id.includes('@')) return 'A UPI ID has an @ in it, like name@bank.';
  if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z][a-zA-Z0-9]{1,}$/.test(id)) return 'That UPI ID does not look right. It should look like name@bank.';
  return undefined;
}

export const cardDigits = (value: string) => value.replace(/\D/g, '').slice(0, 19);

/** "4111111111111111" becomes "4111 1111 1111 1111". */
export const formatCardNumber = (value: string) => cardDigits(value).replace(/(.{4})/g, '$1 ').trim();

export function cardBrand(value: string): string | undefined {
  const d = cardDigits(value);
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(d)) return 'RuPay';
  if (/^3[47]/.test(d)) return 'Amex';
  return undefined;
}

function passesLuhn(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export function validateCardNumber(value: string): string | undefined {
  const d = cardDigits(value);
  if (!d) return 'Enter the card number.';
  if (d.length < 13) return 'The card number is too short. Most cards have 16 digits.';
  if (!passesLuhn(d)) return 'That card number does not look right. Check the digits and try again.';
  return undefined;
}

/** Typing "1227" gives "12/27". */
export function formatExpiry(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function validateExpiry(value: string, now: Date = new Date()): string | undefined {
  const d = value.replace(/\D/g, '');
  if (!d) return 'Enter the expiry date.';
  if (d.length < 4) return 'Enter the expiry as month and year, like 08/29.';
  const month = Number(d.slice(0, 2));
  const year = 2000 + Number(d.slice(2));
  if (month < 1 || month > 12) return 'The month should be between 01 and 12.';
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return 'This card has expired. Use a different card.';
  return undefined;
}

export function validateCvv(value: string, cardNumber: string): string | undefined {
  const length = cardBrand(cardNumber) === 'Amex' ? 4 : 3;
  if (!value) return 'Enter the CVV.';
  if (value.length !== length) return `The CVV is the ${length}-digit code on the ${length === 4 ? 'front' : 'back'} of the card.`;
  return undefined;
}

export function validateCardName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return 'Enter the name printed on the card.';
  if (name.length < 2 || /\d/.test(name)) return 'Enter the name as it is printed on the card.';
  return undefined;
}

/** Only same-site paths are accepted as a return target after sign-in. */
export function safeNextPath(next: string | null | undefined, fallback = '/shop'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\') || next.startsWith('/login')) return fallback;
  return next;
}
