import { SEED_DAILY_STATS, SERVICE_AREAS, formatCompact, formatPrice, type Category, type DailyStat, type Product } from '@freshlyhub/core';

/**
 * Figures behind the dashboard and reports.
 *
 * The seeded store carries 30 days of daily totals (SEED_DAILY_STATS) and a handful of orders,
 * not an order history. Everything finer than a day (hours, categories, products, zones) is
 * derived here from those daily totals with fixed weights, so every screen agrees with every
 * other one. Swap these functions for API calls when a backend exists.
 */

export type RangeKey = 'today' | '7d' | '30d';
export const RANGE_OPTIONS: { value: RangeKey; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
];
export const RANGE_NOUN: Record<RangeKey, string> = { today: 'today', '7d': 'the last 7 full days', '30d': 'the last 30 full days' };
export const RANGE_COMPARE: Record<RangeKey, string> = { today: 'vs yesterday at this hour', '7d': 'vs previous 7 days', '30d': 'vs previous 30 days' };

const mod = (n: number, m: number) => ((n % m) + m) % m;
const WOBBLE = [12, -18, 25, 4, -9, 31, -22, 8, 16, -5];

/** The 31 days before the seeded window, continued backwards on the same curve, so a 30-day view has a full period to compare with. */
function earlierStats(): DailyStat[] {
  const start = new Date(`${SEED_DAILY_STATS[0].date}T12:00:00`);
  return Array.from({ length: 31 }, (_, k) => {
    const i = k - 31;
    const d = new Date(start.getTime() + i * 86400000);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    const orders = Math.round((310 + i * 6 + WOBBLE[mod(i, 10)]) * (weekend ? 1.22 : 1));
    return {
      date: d.toISOString().slice(0, 10),
      orders,
      revenue: orders * (386 + mod(i, 7) * 9),
      newCustomers: Math.round(orders * 0.11) + mod(i, 4),
      avgDeliveryMin: Math.round((11.8 - i * 0.05 + (weekend ? 1.4 : 0)) * 10) / 10,
    };
  });
}

/** 61 days, oldest first. The last entry is today, a part day; the 60 before it are complete. */
export const HISTORY: DailyStat[] = [...earlierStats(), ...SEED_DAILY_STATS];

/** Opening hours of the hubs, and the share of a day's orders each hour usually carries. */
const HOUR_WEIGHTS: [hour: number, weight: number][] = [
  [6, 0.04], [7, 0.08], [8, 0.11], [9, 0.1], [10, 0.09], [11, 0.06], [12, 0.05], [13, 0.04], [14, 0.03],
  [15, 0.03], [16, 0.04], [17, 0.06], [18, 0.08], [19, 0.08], [20, 0.06], [21, 0.03], [22, 0.015], [23, 0.005],
];
/** The seeded "today" stops after the 10 am hour. */
const LAST_HOUR_TODAY = 10;
const DAY_PROGRESS = HOUR_WEIGHTS.filter(([h]) => h <= LAST_HOUR_TODAY).reduce((sum, [, w]) => sum + w, 0);

export interface Totals {
  orders: number;
  revenue: number;
  aov: number;
  avgDeliveryMin: number;
  newCustomers: number;
}

export function totals(days: DailyStat[]): Totals {
  const orders = days.reduce((s, d) => s + d.orders, 0);
  const revenue = days.reduce((s, d) => s + d.revenue, 0);
  const minutes = days.reduce((s, d) => s + d.avgDeliveryMin * d.orders, 0);
  return {
    orders,
    revenue,
    aov: orders ? revenue / orders : 0,
    avgDeliveryMin: orders ? minutes / orders : 0,
    newCustomers: days.reduce((s, d) => s + d.newCustomers, 0),
  };
}

const scaleDay = (d: DailyStat, share: number): DailyStat => ({ ...d, orders: Math.round(d.orders * share), revenue: Math.round(d.revenue * share), newCustomers: Math.round(d.newCustomers * share) });

/**
 * Days in the range and the equal-length period before it. "Today" compares with yesterday up to
 * the same hour. Longer ranges count full days only, so a half-finished today never drags a trend down.
 */
export function rangeDays(range: RangeKey, history: DailyStat[] = HISTORY): { current: DailyStat[]; previous: DailyStat[] } {
  if (range === 'today') return { current: history.slice(-1), previous: [scaleDay(history[history.length - 2], DAY_PROGRESS)] };
  return fullDays(range === '7d' ? 7 : 30, history);
}

/** The last n complete days (today left out) and the n before them. */
export function fullDays(n: number, history: DailyStat[] = HISTORY): { current: DailyStat[]; previous: DailyStat[] } {
  const complete = history.slice(0, -1);
  return { current: complete.slice(-n), previous: complete.slice(-2 * n, -n) };
}

export interface Change {
  value: string;
  direction: 'up' | 'down';
  good: boolean;
}

/** Percentage change for a StatCard. `higherIsBetter` is false for delivery time. */
export function change(current: number, previous: number, higherIsBetter = true): Change | undefined {
  if (!previous) return undefined;
  const pct = ((current - previous) / previous) * 100;
  if (Math.abs(pct) < 0.05) return undefined;
  const up = pct > 0;
  return { value: `${Math.abs(pct).toFixed(1)}%`, direction: up ? 'up' : 'down', good: up === higherIsBetter };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dayOf = (date: string) => new Date(`${date}T12:00:00`);

/** "12 Dec" */
export const shortDate = (date: string) => `${dayOf(date).getDate()} ${MONTHS[dayOf(date).getMonth()]}`;
/** "Sat, 12 Dec" */
export const longDate = (date: string) => `${WEEKDAYS[dayOf(date).getDay()]}, ${shortDate(date)}`;
export const hourLabel = (hour: number) => `${(hour % 24) % 12 || 12} ${hour % 24 < 12 ? 'am' : 'pm'}`;

export interface HourStat {
  hour: number;
  /** Null for hours that have not happened yet. */
  orders: number | null;
  revenue: number | null;
}

/** Today's orders spread over the hours so far. The hourly counts add up to the day's total exactly. */
export function hourlyToday(history: DailyStat[] = HISTORY): HourStat[] {
  const today = history[history.length - 1];
  const perOrder = today.orders ? today.revenue / today.orders : 0;
  let assigned = 0;
  let weightSoFar = 0;
  return HOUR_WEIGHTS.map(([hour, weight]) => {
    if (hour > LAST_HOUR_TODAY) return { hour, orders: null, revenue: null };
    weightSoFar += weight;
    const upTo = Math.round((today.orders * weightSoFar) / DAY_PROGRESS);
    const orders = upTo - assigned;
    assigned = upTo;
    return { hour, orders, revenue: Math.round(orders * perOrder) };
  });
}

/** Average orders per weekday over the range, Monday first. */
export function weekdayAverages(days: DailyStat[]): { label: string; title: string; value: number }[] {
  return [1, 2, 3, 4, 5, 6, 0].map((dow) => {
    const matching = days.filter((d) => dayOf(d.date).getDay() === dow);
    return { label: WEEKDAYS[dow], title: `${WEEKDAYS_LONG[dow]}, daily average`, value: matching.length ? Math.round(matching.reduce((s, d) => s + d.orders, 0) / matching.length) : 0 };
  });
}

export interface ProductSales {
  product: Product;
  units: number;
  revenue: number;
  share: number;
}

/**
 * Splits the period's revenue across the live catalogue in proportion to each product's
 * popularity and price. Category figures are summed from the same split.
 */
export function productSales(products: Product[], revenue: number): ProductSales[] {
  const weights = products.map((p) => (p.popularity + 60) * (p.variants[0]?.price ?? 0));
  const total = weights.reduce((s, w) => s + w, 0);
  if (!total) return [];
  return products
    .map((product, i) => {
      const share = weights[i] / total;
      const price = product.variants[0]?.price || 1;
      const units = Math.max(1, Math.round((revenue * share) / price));
      return { product, units, revenue: units * price, share };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export interface CategorySales {
  id: string;
  name: string;
  revenue: number;
  share: number;
  units: number;
}

export function categorySales(sales: ProductSales[], categories: Category[]): CategorySales[] {
  const total = sales.reduce((s, row) => s + row.revenue, 0) || 1;
  const byId = new Map<string, { revenue: number; units: number }>();
  for (const row of sales) {
    const entry = byId.get(row.product.categoryId) ?? { revenue: 0, units: 0 };
    entry.revenue += row.revenue;
    entry.units += row.units;
    byId.set(row.product.categoryId, entry);
  }
  return [...byId.entries()]
    .map(([id, entry]) => ({ id, name: categories.find((c) => c.id === id)?.name ?? 'Uncategorised', revenue: entry.revenue, units: entry.units, share: entry.revenue / total }))
    .sort((a, b) => b.revenue - a.revenue);
}

const ZONE_WEIGHTS: Record<string, number> = {
  'Zoo Road': 0.16, Beltola: 0.14, Ganeshguri: 0.12, Chandmari: 0.1, 'Six Mile': 0.1, Ulubari: 0.09, Panbazar: 0.08, Silpukhuri: 0.08, Khanapara: 0.07, Kahilipara: 0.06,
};

export interface ZoneDelivery {
  area: string;
  pincode: string;
  deliveries: number;
  share: number;
  avgMin: number;
  onTimePct: number;
}

/** Minutes promised to customers. Deliveries inside it count as on time. */
export const DELIVERY_PROMISE_MIN = 12;

/** On-time share falls as the average creeps past the promise. */
export const onTimePct = (avgMin: number) => Math.round(Math.max(60, Math.min(99, 97 - Math.max(0, avgMin - 10) * 4.5)) * 10) / 10;

export function zoneDeliveries(orders: number, avgMin: number): ZoneDelivery[] {
  const fastest = Math.min(...SERVICE_AREAS.map((a) => a.etaMin));
  return SERVICE_AREAS.map((area) => {
    const share = ZONE_WEIGHTS[area.area] ?? 0.05;
    const zoneAvg = Math.round((avgMin - 2.2 + (area.etaMin - fastest) * 0.55) * 10) / 10;
    return { area: area.area, pincode: area.pincode, deliveries: Math.round(orders * share), share, avgMin: zoneAvg, onTimePct: onTimePct(zoneAvg) };
  }).sort((a, b) => b.deliveries - a.deliveries);
}

/** "₹1.4 L" for axis ticks and compact figures. */
export const compactRupees = (value: number) => `\u20b9${formatCompact(Math.round(value))}`;
export const wholeRupees = (value: number) => formatPrice(Math.round(value));
export const minutes = (value: number) => `${value.toFixed(1)} min`;
export const percent = (share: number) => `${(share * 100).toFixed(share < 0.1 ? 1 : 0)}%`;
export const count = (value: number) => new Intl.NumberFormat('en-IN').format(Math.round(value));
