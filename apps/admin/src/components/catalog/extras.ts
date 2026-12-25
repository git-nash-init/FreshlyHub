import type { AdminRole, Banner, BlogPost, Coupon, InventoryRow, Product, ProductTag, PushCampaign, Store } from '@freshlyhub/core';

/*
 * Fields the console needs that the shared types do not have yet. They are saved on the same
 * records through the normal store actions, so they persist with the rest of the demo data.
 * When the backend arrives these belong in packages/core/src/types.ts.
 */
export type AdminBanner = Banner & { active?: boolean };
export type AdminCoupon = Coupon & { active?: boolean };
export type AdminBlogPost = BlogPost & { published?: boolean };
export type AdminStore = Store & { prepMin?: number };
export type AdminCampaign = PushCampaign & { href?: string; area?: string; sentAt?: string };

export const isBannerActive = (banner: AdminBanner) => banner.active !== false;
export const isCouponActive = (coupon: AdminCoupon) => coupon.active !== false;
export const isPostPublished = (post: AdminBlogPost) => post.published !== false;
/** Packing time before a rider can collect. Hubs pack from shelves; partner stores cut and weigh to order. */
export const prepMinutes = (store: AdminStore) => store.prepMin ?? (store.kind === 'hub' ? 4 : 8);

export const TAG_LABELS: Record<ProductTag, string> = {
  bestseller: 'Bestseller',
  new: 'New',
  local: 'Local',
  organic: 'Organic',
  deal: 'Deal',
};
export const ALL_TAGS: ProductTag[] = ['bestseller', 'new', 'local', 'organic', 'deal'];

export const DIET_LABELS: Record<Product['diet'], string> = {
  veg: 'Vegetarian (green mark)',
  nonveg: 'Non-vegetarian (brown mark)',
  none: 'No mark (not a food item)',
};

export const ROLE_LABELS: Record<AdminRole, string> = {
  owner: 'Owner',
  manager: 'Manager',
  catalogue: 'Catalogue',
  support: 'Support',
  finance: 'Finance',
};

export const AUDIENCE_LABELS: Record<PushCampaign['audience'], string> = {
  all: 'All customers',
  new_users: 'New customers',
  lapsed: 'Lapsed customers',
  area: 'One service area',
};

export type StockState = 'in' | 'partial' | 'out';
export function stockState(product: Product): StockState {
  const available = product.variants.filter((v) => v.inStock).length;
  if (available === 0) return 'out';
  return available === product.variants.length ? 'in' : 'partial';
}
export const STOCK_LABELS: Record<StockState, string> = { in: 'In stock', partial: 'Some sizes out', out: 'Out of stock' };
export const STOCK_TONES: Record<StockState, 'success' | 'warning' | 'error'> = { in: 'success', partial: 'warning', out: 'error' };

export type InventoryLevel = 'ok' | 'low' | 'out';
export const inventoryLevel = (row: InventoryRow): InventoryLevel => (row.stock <= 0 ? 'out' : row.stock <= row.reorderLevel ? 'low' : 'ok');
export const LEVEL_LABELS: Record<InventoryLevel, string> = { ok: 'In stock', low: 'Low', out: 'Out' };
export const LEVEL_TONES: Record<InventoryLevel, 'success' | 'warning' | 'error'> = { ok: 'success', low: 'warning', out: 'error' };

export function priceRange(product: Product): { min: number; max: number } {
  const prices = product.variants.map((v) => v.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}
