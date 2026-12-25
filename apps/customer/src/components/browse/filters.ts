import { discountPercent, formatPrice, getBrand, type Product, type ProductQuery, type SortKey } from '@freshlyhub/core';

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'price_asc', label: 'Price, low to high' },
  { key: 'price_desc', label: 'Price, high to low' },
  { key: 'discount', label: 'Biggest discount' },
  { key: 'rating', label: 'Customer rating' },
  { key: 'newest', label: 'Newest first' },
];

export const sortLabel = (key: SortKey) => SORT_OPTIONS.find((o) => o.key === key)?.label ?? 'Relevance';

export interface PriceBucket {
  id: string;
  label: string;
  min?: number;
  max?: number;
}

export const PRICE_BUCKETS: PriceBucket[] = [
  { id: 'under-50', label: `Under ${formatPrice(50)}`, max: 49 },
  { id: '50-99', label: `${formatPrice(50)} to ${formatPrice(99)}`, min: 50, max: 99 },
  { id: '100-199', label: `${formatPrice(100)} to ${formatPrice(199)}`, min: 100, max: 199 },
  { id: '200-up', label: `${formatPrice(200)} and above`, min: 200 },
];

export interface Filters {
  sort: SortKey;
  priceId?: string;
  brandIds: string[];
  diet?: 'veg' | 'nonveg';
  inStockOnly: boolean;
  dealsOnly: boolean;
}

export const DEFAULT_FILTERS: Filters = { sort: 'relevance', brandIds: [], inStockOnly: false, dealsOnly: false };

/** Drops every filter but keeps the chosen sort order. */
export const clearFilters = (f: Filters): Filters => ({ ...DEFAULT_FILTERS, sort: f.sort });

/** Number of filters in effect. Sort order is not a filter. */
export function filterCount(f: Filters): number {
  return (f.priceId ? 1 : 0) + f.brandIds.length + (f.diet ? 1 : 0) + (f.inStockOnly ? 1 : 0) + (f.dealsOnly ? 1 : 0);
}

/** The part of the filters the catalogue query understands, on top of the screen's fixed query. */
export function toQuery(base: ProductQuery, f: Filters): ProductQuery {
  const bucket = PRICE_BUCKETS.find((b) => b.id === f.priceId);
  return {
    ...base,
    brandIds: f.brandIds.length ? f.brandIds : base.brandIds,
    minPrice: bucket?.min ?? base.minPrice,
    maxPrice: bucket?.max ?? base.maxPrice,
    diet: f.diet ?? base.diet,
    inStockOnly: f.inStockOnly || base.inStockOnly,
    sort: f.sort,
  };
}

/** The variant a product card shows: the first pack size in stock. */
export const displayVariant = (product: Product) => product.variants.find((v) => v.inStock) ?? product.variants[0];

/** Matches the turmeric tag on the card, which appears from 5% off. */
export const isOnOffer = (product: Product) => discountPercent(displayVariant(product)) >= 5;

/** Filters the catalogue query has no field for. */
export function refine(products: Product[], f: Filters): Product[] {
  return f.dealsOnly ? products.filter(isOnOffer) : products;
}

export interface BrandOption {
  id: string;
  name: string;
  count: number;
}

/** Brands present in a list, most products first. */
export function brandOptions(products: Product[]): BrandOption[] {
  const counts = new Map<string, number>();
  for (const p of products) counts.set(p.brandId, (counts.get(p.brandId) ?? 0) + 1);
  return [...counts]
    .map(([id, count]) => ({ id, name: getBrand(id)?.name ?? id, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export interface AppliedChip {
  key: string;
  label: string;
  /** The filters with this one removed. */
  without: Filters;
}

export function appliedChips(f: Filters): AppliedChip[] {
  const chips: AppliedChip[] = [];
  const bucket = PRICE_BUCKETS.find((b) => b.id === f.priceId);
  if (bucket) chips.push({ key: 'price', label: bucket.label, without: { ...f, priceId: undefined } });
  for (const id of f.brandIds) chips.push({ key: `brand-${id}`, label: getBrand(id)?.name ?? id, without: { ...f, brandIds: f.brandIds.filter((x) => x !== id) } });
  if (f.diet) chips.push({ key: 'diet', label: f.diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian', without: { ...f, diet: undefined } });
  if (f.inStockOnly) chips.push({ key: 'stock', label: 'In stock', without: { ...f, inStockOnly: false } });
  if (f.dealsOnly) chips.push({ key: 'deals', label: 'On offer', without: { ...f, dealsOnly: false } });
  return chips;
}

/** "08:00" becomes "8 am", "23:30" becomes "11:30 pm". */
export function formatClock(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h)) return hhmm;
  const suffix = h < 12 ? 'am' : 'pm';
  const hour = h % 12 || 12;
  return m ? `${hour}:${String(m).padStart(2, '0')} ${suffix}` : `${hour} ${suffix}`;
}
