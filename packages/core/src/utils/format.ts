import type { OrderStatus, RiderJobStage } from '../types';

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "\u20b91,250". Whole rupees unless the amount has paise. */
export function formatPrice(amount: number): string {
  return `\u20b9${Number.isInteger(amount) ? inr.format(amount) : inr2.format(amount)}`;
}

export function formatCompact(n: number): string {
  if (n >= 10000000) return `${(n / 10000000).toFixed(1).replace(/\.0$/, '')} Cr`;
  if (n >= 100000) return `${(n / 100000).toFixed(1).replace(/\.0$/, '')} L`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`;
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)}, ${formatTime(iso)}`;
}

/** "Just now", "12 min ago", "3 h ago", "Yesterday", then a date. */
export function timeAgo(iso: string, now: Date = new Date()): string {
  const diff = Math.max(0, now.getTime() - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.floor(h / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return formatDate(iso);
}

export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-10);
  return digits.length === 10 ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : phone;
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-10);
  return digits.length === 10 ? `+91 ${digits.slice(0, 2)}XXX XX${digits.slice(7)}` : phone;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export function pluralize(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  placed: 'Order placed',
  confirmed: 'Confirmed by store',
  packing: 'Being packed',
  out_for_delivery: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

/** The four steps a live order moves through, in order. */
export const ORDER_FLOW: OrderStatus[] = ['placed', 'confirmed', 'packing', 'out_for_delivery', 'delivered'];

export const isActiveOrder = (status: OrderStatus) => status !== 'delivered' && status !== 'cancelled' && status !== 'refunded';

export const RIDER_STAGE_LABEL: Record<RiderJobStage, string> = {
  offered: 'New request',
  accepted: 'Heading to store',
  at_store: 'At the store',
  picked_up: 'Heading to customer',
  at_customer: 'At the customer',
  delivered: 'Delivered',
  declined: 'Declined',
  missed: 'Missed',
};

export function validatePhone(value: string): string | undefined {
  const digits = value.replace(/\D/g, '');
  if (!digits) return 'Enter your mobile number.';
  if (digits.length !== 10) return 'Enter all 10 digits of your mobile number.';
  if (!/^[6-9]/.test(digits)) return 'Indian mobile numbers start with 6, 7, 8 or 9.';
  return undefined;
}

export function validatePincode(value: string): string | undefined {
  if (!value.trim()) return 'Enter your 6-digit pincode.';
  if (!/^\d{6}$/.test(value.trim())) return 'A pincode has exactly 6 digits.';
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) return undefined;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? undefined : 'That email address does not look right.';
}

export function validateRequired(value: string, what: string): string | undefined {
  return value.trim() ? undefined : `Enter ${what}.`;
}

let idCounter = 0;
export function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}${idCounter.toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

export function makeOrderNumber(): string {
  return `FH-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function makeOtp(length = 4): string {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
}
