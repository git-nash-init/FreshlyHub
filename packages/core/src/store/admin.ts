import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BANNERS, BRANDS, CATEGORIES, COUPONS, PRODUCTS, STORES, reviewsFor } from '../data/catalog';
import { BLOG_POSTS, FAQS, LEGAL_DOCS } from '../data/content';
import {
  SEED_CAMPAIGNS, SEED_CUSTOMERS, SEED_INVENTORY, SEED_ORDERS, SEED_PAYOUTS, SEED_RIDERS, SEED_STAFF, SEED_TICKETS,
} from '../data/seed';
import type {
  Banner, BlogPost, Brand, BusinessSettings, Category, Coupon, Customer, Faq, InventoryRow, LegalDoc, Order, OrderStatus,
  Payout, Product, PushCampaign, Review, Rider, StaffMember, Store, SupportTicket,
} from '../types';
import { ORDER_FLOW, makeId } from '../utils/format';
import { DEFAULT_SETTINGS } from '../utils/pricing';
import { jsonStorage, registerStore } from './storage';

const nowIso = () => new Date().toISOString();

export interface AdminReview extends Review {
  productName: string;
  status: 'published' | 'hidden';
}

const seedReviews = (): AdminReview[] =>
  PRODUCTS.slice(0, 14).flatMap((p) => reviewsFor(p.id).slice(0, 2).map((r) => ({ ...r, productName: p.name, status: 'published' as const })));

/** Demo sign-in for the admin panel. Shown on the login screen in this build. */
export const ADMIN_DEMO_LOGIN = { email: 'owner@freshlyhub.example', password: 'freshly-demo' };

interface AdminState {
  staffId?: string;
  products: Product[];
  categories: Category[];
  brands: Brand[];
  stores: Store[];
  orders: Order[];
  riders: Rider[];
  customers: Customer[];
  coupons: Coupon[];
  banners: Banner[];
  tickets: SupportTicket[];
  reviews: AdminReview[];
  campaigns: PushCampaign[];
  inventory: InventoryRow[];
  payouts: Payout[];
  staff: StaffMember[];
  faqs: Faq[];
  legal: LegalDoc[];
  blog: BlogPost[];
  settings: BusinessSettings;

  signIn: (email: string, password: string) => string | undefined;
  signOut: () => void;

  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  setVariantStock: (productId: string, variantId: string, inStock: boolean) => void;
  saveCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  saveBrand: (brand: Brand) => void;
  deleteBrand: (id: string) => void;
  saveStore: (store: Store) => void;
  setInventory: (productId: string, variantId: string, stock: number) => void;

  setOrderStatus: (orderId: string, status: OrderStatus) => void;
  assignRider: (orderId: string, riderId: string) => void;
  resolveRefund: (orderId: string, decision: 'approved' | 'rejected', note: string) => void;

  setRiderKyc: (riderId: string, status: Rider['kycStatus']) => void;
  setPayoutStatus: (payoutId: string, status: Payout['status']) => void;
  setCustomerStatus: (customerId: string, status: Customer['status']) => void;
  adjustWallet: (customerId: string, delta: number) => void;

  saveCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
  saveBanner: (banner: Banner) => void;
  deleteBanner: (id: string) => void;
  saveCampaign: (campaign: PushCampaign) => void;
  sendCampaign: (id: string) => void;

  replyTicket: (ticketId: string, text: string) => void;
  setTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;
  setReviewStatus: (reviewId: string, status: AdminReview['status']) => void;
  replyReview: (reviewId: string, reply: string) => void;

  saveFaq: (faq: Faq) => void;
  deleteFaq: (id: string) => void;
  saveLegal: (doc: LegalDoc) => void;
  saveBlog: (post: BlogPost) => void;
  deleteBlog: (id: string) => void;

  saveStaff: (member: StaffMember) => void;
  removeStaff: (id: string) => void;
  updateSettings: (patch: Partial<BusinessSettings>) => void;
  resetDemoData: () => void;
}

function upsert<T>(list: T[], item: T, same: (a: T) => boolean): T[] {
  return list.some(same) ? list.map((x) => (same(x) ? item : x)) : [item, ...list];
}

const seedData = () => ({
  products: PRODUCTS,
  categories: CATEGORIES,
  brands: BRANDS,
  stores: STORES,
  orders: SEED_ORDERS,
  riders: SEED_RIDERS,
  customers: SEED_CUSTOMERS,
  coupons: COUPONS,
  banners: BANNERS,
  tickets: [
    ...SEED_TICKETS,
    {
      id: 'tkt-3', number: 'TKT-2296', subject: 'Want to list my bakery on FreshlyHub', category: 'partner_request' as const, priority: 'medium' as const, status: 'open' as const,
      createdAt: new Date(Date.now() - 5 * 3600000).toISOString(), customerName: 'Nilakshi Bora',
      messages: [{ id: 'm1', from: 'me' as const, text: 'I run a home bakery in Khanapara. How do I become a partner store?', at: new Date(Date.now() - 5 * 3600000).toISOString() }],
    },
  ] as SupportTicket[],
  reviews: seedReviews(),
  campaigns: SEED_CAMPAIGNS,
  inventory: SEED_INVENTORY,
  payouts: SEED_PAYOUTS,
  staff: SEED_STAFF,
  faqs: FAQS,
  legal: LEGAL_DOCS,
  blog: BLOG_POSTS,
  settings: DEFAULT_SETTINGS,
});

export const useAdminStore = registerStore(
  create<AdminState>()(
    persist(
      (set, get) => ({
        ...seedData(),

        signIn: (email, password) => {
          const member = get().staff.find((s) => s.email.toLowerCase() === email.trim().toLowerCase());
          if (!email.trim() || !password) return 'Enter your email and password.';
          if (!member || password !== ADMIN_DEMO_LOGIN.password) return 'The email or password is not right.';
          if (!member.active) return 'This account has been deactivated. Ask the owner to restore access.';
          set({ staffId: member.id });
          return undefined;
        },
        signOut: () => set({ staffId: undefined }),

        saveProduct: (product) => set((s) => ({ products: upsert(s.products, product, (x) => x.id === product.id) })),
        deleteProduct: (id) => set((s) => ({ products: s.products.filter((x) => x.id !== id), inventory: s.inventory.filter((r) => r.productId !== id) })),
        setVariantStock: (productId, variantId, inStock) =>
          set((s) => ({
            products: s.products.map((p) => (p.id === productId ? { ...p, variants: p.variants.map((v) => (v.id === variantId ? { ...v, inStock } : v)) } : p)),
          })),
        saveCategory: (category) => set((s) => ({ categories: upsert(s.categories, category, (x) => x.id === category.id) })),
        deleteCategory: (id) => set((s) => ({ categories: s.categories.filter((x) => x.id !== id) })),
        saveBrand: (brand) => set((s) => ({ brands: upsert(s.brands, brand, (x) => x.id === brand.id) })),
        deleteBrand: (id) => set((s) => ({ brands: s.brands.filter((x) => x.id !== id) })),
        saveStore: (store) => set((s) => ({ stores: upsert(s.stores, store, (x) => x.id === store.id) })),
        setInventory: (productId, variantId, stock) =>
          set((s) => ({
            inventory: s.inventory.map((r) => (r.productId === productId && r.variantId === variantId ? { ...r, stock: Math.max(0, stock) } : r)),
            products: s.products.map((p) => (p.id === productId ? { ...p, variants: p.variants.map((v) => (v.id === variantId ? { ...v, inStock: stock > 0 } : v)) } : p)),
          })),

        setOrderStatus: (orderId, status) =>
          set((s) => ({
            orders: s.orders.map((o) =>
              o.id === orderId
                ? {
                    ...o,
                    status,
                    timeline: [...o.timeline, { status, at: nowIso() }],
                    deliveredAt: status === 'delivered' ? nowIso() : o.deliveredAt,
                    payment: status === 'delivered' ? { ...o.payment, status: 'paid' } : status === 'refunded' ? { ...o.payment, status: 'refunded' } : o.payment,
                  }
                : o,
            ),
          })),
        assignRider: (orderId, riderId) => set((s) => ({ orders: s.orders.map((o) => (o.id === orderId ? { ...o, riderId } : o)) })),
        resolveRefund: (orderId, decision, note) =>
          set((s) => ({
            orders: s.orders.map((o) =>
              o.id === orderId && o.refund ? { ...o, refund: { ...o.refund, status: decision === 'approved' ? 'refunded' : 'rejected', resolutionNote: note } } : o,
            ),
          })),

        setRiderKyc: (riderId, status) => set((s) => ({ riders: s.riders.map((r) => (r.id === riderId ? { ...r, kycStatus: status } : r)) })),
        setPayoutStatus: (payoutId, status) =>
          set((s) => ({
            payouts: s.payouts.map((p) => (p.id === payoutId ? { ...p, status, paidAt: status === 'paid' ? nowIso() : p.paidAt, reference: status === 'paid' ? `NEFT${Date.now().toString().slice(-8)}` : p.reference } : p)),
          })),
        setCustomerStatus: (customerId, status) => set((s) => ({ customers: s.customers.map((c) => (c.id === customerId ? { ...c, status } : c)) })),
        adjustWallet: (customerId, delta) =>
          set((s) => ({ customers: s.customers.map((c) => (c.id === customerId ? { ...c, walletBalance: Math.max(0, c.walletBalance + delta) } : c)) })),

        saveCoupon: (coupon) => set((s) => ({ coupons: upsert(s.coupons, coupon, (x) => x.code === coupon.code) })),
        deleteCoupon: (code) => set((s) => ({ coupons: s.coupons.filter((x) => x.code !== code) })),
        saveBanner: (banner) => set((s) => ({ banners: upsert(s.banners, banner, (x) => x.id === banner.id) })),
        deleteBanner: (id) => set((s) => ({ banners: s.banners.filter((x) => x.id !== id) })),
        saveCampaign: (campaign) => set((s) => ({ campaigns: upsert(s.campaigns, campaign, (x) => x.id === campaign.id) })),
        sendCampaign: (id) =>
          set((s) => ({
            campaigns: s.campaigns.map((c) => (c.id === id ? { ...c, status: 'sent', sentTo: c.audience === 'all' ? 6240 : 1480, opened: 0, scheduledAt: undefined } : c)),
          })),

        replyTicket: (ticketId, text) =>
          set((s) => ({
            tickets: s.tickets.map((t) =>
              t.id === ticketId ? { ...t, status: t.status === 'open' ? 'in_progress' : t.status, messages: [...t.messages, { id: makeId('m'), from: 'them', text, at: nowIso() }] } : t,
            ),
          })),
        setTicketStatus: (ticketId, status) => set((s) => ({ tickets: s.tickets.map((t) => (t.id === ticketId ? { ...t, status } : t)) })),
        setReviewStatus: (reviewId, status) => set((s) => ({ reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, status } : r)) })),
        replyReview: (reviewId, reply) => set((s) => ({ reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, storeReply: reply } : r)) })),

        saveFaq: (faq) => set((s) => ({ faqs: upsert(s.faqs, faq, (x) => x.id === faq.id) })),
        deleteFaq: (id) => set((s) => ({ faqs: s.faqs.filter((x) => x.id !== id) })),
        saveLegal: (doc) => set((s) => ({ legal: upsert(s.legal, doc, (x) => x.slug === doc.slug) })),
        saveBlog: (post) => set((s) => ({ blog: upsert(s.blog, post, (x) => x.id === post.id) })),
        deleteBlog: (id) => set((s) => ({ blog: s.blog.filter((x) => x.id !== id) })),

        saveStaff: (member) => set((s) => ({ staff: upsert(s.staff, member, (x) => x.id === member.id) })),
        removeStaff: (id) => set((s) => ({ staff: s.staff.filter((x) => x.id !== id) })),
        updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
        resetDemoData: () => set({ ...seedData() }),
      }),
      { name: 'fh-admin', storage: jsonStorage(), skipHydration: true, version: 1 },
    ),
  ),
);

export const useAdminStaff = () => useAdminStore((s) => s.staff.find((m) => m.id === s.staffId));

/** Statuses an admin may move an order to from its current one. */
export function nextOrderStatuses(status: OrderStatus): OrderStatus[] {
  if (status === 'delivered') return ['refunded'];
  if (status === 'cancelled' || status === 'refunded') return [];
  const next = ORDER_FLOW[ORDER_FLOW.indexOf(status) + 1];
  return next ? [next, 'cancelled'] : ['cancelled'];
}
