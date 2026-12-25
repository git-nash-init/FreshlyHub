import { useMemo } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { COUPONS, SERVICE_AREAS, STORES, getProduct, getVariant } from '../data/catalog';
import {
  DEMO_USER, SEED_ADDRESSES, SEED_CHATS, SEED_NOTIFICATIONS, SEED_ORDERS, SEED_POINTS_BALANCE, SEED_POINTS_TXNS,
  SEED_TICKETS, SEED_WALLET_BALANCE, SEED_WALLET_TXNS,
} from '../data/seed';
import type {
  Address, AppNotification, Bill, CartLine, ChatThread, DeliverySlot, Language, NetworkMode, Order, OrderStatus,
  PaymentMethod, PointsTxn, RefundRequest, SubstitutionPreference, SupportTicket, ThemePreference, TicketCategory,
  TicketPriority, User, WalletTxn,
} from '../types';
import { ORDER_FLOW, isActiveOrder, makeId, makeOrderNumber, makeOtp } from '../utils/format';
import { DEFAULT_SETTINGS, checkCoupon, computeBill, type CouponCheck } from '../utils/pricing';
import { jsonStorage, registerStore } from './storage';

const nowIso = () => new Date().toISOString();

// ---------- App preferences ----------

interface AppState {
  hydrated: boolean;
  onboarded: boolean;
  language: Language;
  theme: ThemePreference;
  locationPermission: 'unknown' | 'granted' | 'denied';
  notifyOrders: boolean;
  notifyOffers: boolean;
  notificationPrimerSeen: boolean;
  /** Not persisted. Flip it from Settings > Developer to preview failure states. */
  networkMode: NetworkMode;
  setOnboarded: (v: boolean) => void;
  setLanguage: (l: Language) => void;
  setTheme: (t: ThemePreference) => void;
  setLocationPermission: (p: AppState['locationPermission']) => void;
  setNotify: (patch: Partial<Pick<AppState, 'notifyOrders' | 'notifyOffers' | 'notificationPrimerSeen'>>) => void;
  setNetworkMode: (m: NetworkMode) => void;
}

export const useAppStore = registerStore(
  create<AppState>()(
    persist(
      (set) => ({
        hydrated: false,
        onboarded: false,
        language: 'en',
        theme: 'system',
        locationPermission: 'unknown',
        notifyOrders: true,
        notifyOffers: false,
        notificationPrimerSeen: false,
        networkMode: 'online',
        setOnboarded: (onboarded) => set({ onboarded }),
        setLanguage: (language) => set({ language }),
        setTheme: (theme) => set({ theme }),
        setLocationPermission: (locationPermission) => set({ locationPermission }),
        setNotify: (patch) => set(patch),
        setNetworkMode: (networkMode) => set({ networkMode }),
      }),
      {
        name: 'fh-app',
        storage: jsonStorage(),
        skipHydration: true,
        partialize: ({ onboarded, language, theme, locationPermission, notifyOrders, notifyOffers, notificationPrimerSeen }) =>
          ({ onboarded, language, theme, locationPermission, notifyOrders, notifyOffers, notificationPrimerSeen }) as AppState,
        onRehydrateStorage: () => () => useAppStore.setState({ hydrated: true }),
      },
    ),
  ),
);

// ---------- Wallet & points ----------

interface WalletState {
  balance: number;
  txns: WalletTxn[];
  points: number;
  pointsTxns: PointsTxn[];
  addMoney: (amount: number, method: string) => void;
  debit: (amount: number, title: string, note?: string) => void;
  credit: (amount: number, title: string, note?: string) => void;
  earnPoints: (points: number, title: string) => void;
  /** Converts points to wallet money. Returns an error message, or undefined on success. */
  convertPoints: (points: number) => string | undefined;
  reset: (seed: boolean) => void;
}

export const MIN_POINTS_CONVERSION = 200;

export const useWalletStore = registerStore(
  create<WalletState>()(
    persist(
      (set, get) => ({
        balance: 0,
        txns: [],
        points: 0,
        pointsTxns: [],
        addMoney: (amount, method) =>
          set((s) => ({ balance: s.balance + amount, txns: [{ id: makeId('w'), type: 'credit', amount, title: 'Money added', note: method, at: nowIso() }, ...s.txns] })),
        debit: (amount, title, note = 'Wallet payment') =>
          set((s) => ({ balance: Math.max(0, s.balance - amount), txns: [{ id: makeId('w'), type: 'debit', amount, title, note, at: nowIso() }, ...s.txns] })),
        credit: (amount, title, note = '') =>
          set((s) => ({ balance: s.balance + amount, txns: [{ id: makeId('w'), type: 'credit', amount, title, note, at: nowIso() }, ...s.txns] })),
        earnPoints: (points, title) =>
          set((s) => ({ points: s.points + points, pointsTxns: [{ id: makeId('pt'), type: 'earned', points, title, at: nowIso() }, ...s.pointsTxns] })),
        convertPoints: (points) => {
          const s = get();
          if (!Number.isFinite(points) || points <= 0) return 'Enter how many points to convert.';
          if (points < MIN_POINTS_CONVERSION) return `Convert at least ${MIN_POINTS_CONVERSION} points at a time.`;
          if (points % 100 !== 0) return 'Convert points in multiples of 100.';
          if (points > s.points) return `You have ${s.points} points.`;
          const rupees = (points / 100) * DEFAULT_SETTINGS.rupeesPerHundredPoints;
          set({
            points: s.points - points,
            pointsTxns: [{ id: makeId('pt'), type: 'converted', points, title: `Converted to \u20b9${rupees}`, at: nowIso() }, ...s.pointsTxns],
            balance: s.balance + rupees,
            txns: [{ id: makeId('w'), type: 'credit', amount: rupees, title: 'Points converted', note: `${points} points`, at: nowIso() }, ...s.txns],
          });
          return undefined;
        },
        reset: (seed) =>
          set(seed
            ? { balance: SEED_WALLET_BALANCE, txns: SEED_WALLET_TXNS, points: SEED_POINTS_BALANCE, pointsTxns: SEED_POINTS_TXNS }
            : { balance: 0, txns: [], points: 0, pointsTxns: [] }),
      }),
      { name: 'fh-wallet', storage: jsonStorage(), skipHydration: true },
    ),
  ),
);

// ---------- Notifications ----------

interface NotificationState {
  items: AppNotification[];
  push: (n: Omit<AppNotification, 'id' | 'at' | 'read'>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  reset: (seed: boolean) => void;
}

export const useNotificationStore = registerStore(
  create<NotificationState>()(
    persist(
      (set) => ({
        items: [],
        push: (n) => set((s) => ({ items: [{ ...n, id: makeId('n'), at: nowIso(), read: false }, ...s.items] })),
        markRead: (id) => set((s) => ({ items: s.items.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
        markAllRead: () => set((s) => ({ items: s.items.map((n) => ({ ...n, read: true })) })),
        reset: (seed) => set({ items: seed ? SEED_NOTIFICATIONS : [] }),
      }),
      { name: 'fh-notifications', storage: jsonStorage(), skipHydration: true },
    ),
  ),
);

// ---------- Addresses ----------

interface AddressState {
  addresses: Address[];
  selectedId?: string;
  /** Area chosen during onboarding before a full address exists. */
  browsingArea?: { area: string; pincode: string };
  add: (a: Omit<Address, 'id' | 'isDefault'> & { isDefault?: boolean }) => Address;
  update: (id: string, patch: Partial<Address>) => void;
  remove: (id: string) => void;
  select: (id: string) => void;
  setDefault: (id: string) => void;
  setBrowsingArea: (a: { area: string; pincode: string }) => void;
  reset: (seed: boolean) => void;
}

export const useAddressStore = registerStore(
  create<AddressState>()(
    persist(
      (set, get) => ({
        addresses: [],
        add: (a) => {
          const first = get().addresses.length === 0;
          const address: Address = { ...a, id: makeId('addr'), isDefault: a.isDefault ?? first };
          set((s) => ({
            addresses: [...(address.isDefault ? s.addresses.map((x) => ({ ...x, isDefault: false })) : s.addresses), address],
            selectedId: address.id,
            browsingArea: { area: address.area, pincode: address.pincode },
          }));
          return address;
        },
        update: (id, patch) => set((s) => ({ addresses: s.addresses.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
        remove: (id) =>
          set((s) => {
            const addresses = s.addresses.filter((x) => x.id !== id);
            if (addresses.length && !addresses.some((x) => x.isDefault)) addresses[0] = { ...addresses[0], isDefault: true };
            return { addresses, selectedId: s.selectedId === id ? addresses[0]?.id : s.selectedId };
          }),
        select: (id) =>
          set((s) => {
            const a = s.addresses.find((x) => x.id === id);
            return a ? { selectedId: id, browsingArea: { area: a.area, pincode: a.pincode } } : {};
          }),
        setDefault: (id) => set((s) => ({ addresses: s.addresses.map((x) => ({ ...x, isDefault: x.id === id })) })),
        setBrowsingArea: (browsingArea) => set({ browsingArea }),
        reset: (seed) =>
          set(seed
            ? { addresses: SEED_ADDRESSES, selectedId: SEED_ADDRESSES[0].id, browsingArea: { area: SEED_ADDRESSES[0].area, pincode: SEED_ADDRESSES[0].pincode } }
            : { addresses: [], selectedId: undefined }),
      }),
      { name: 'fh-addresses', storage: jsonStorage(), skipHydration: true },
    ),
  ),
);

export function useSelectedAddress(): Address | undefined {
  return useAddressStore((s) => s.addresses.find((a) => a.id === s.selectedId) ?? s.addresses.find((a) => a.isDefault));
}

/** Where we are delivering right now, and how long it takes. */
export function useDeliveryContext() {
  const address = useSelectedAddress();
  const browsing = useAddressStore((s) => s.browsingArea);
  return useMemo(() => {
    const pincode = address?.pincode ?? browsing?.pincode;
    const area = SERVICE_AREAS.find((a) => a.pincode === pincode);
    const store = STORES.find((s) => s.id === area?.storeId) ?? STORES[0];
    return {
      address,
      areaName: address?.area ?? browsing?.area ?? area?.area,
      pincode,
      serviceable: !!area,
      hasLocation: !!pincode,
      etaMin: area?.etaMin ?? store.etaMin,
      store,
    };
  }, [address, browsing]);
}

// ---------- Cart ----------

interface CartState {
  lines: CartLine[];
  couponCode?: string;
  tip: number;
  instructions: string[];
  note: string;
  substitution: SubstitutionPreference;
  useWallet: boolean;
  add: (productId: string, variantId?: string) => void;
  setQty: (productId: string, variantId: string, qty: number) => void;
  increment: (productId: string, variantId: string) => void;
  decrement: (productId: string, variantId: string) => void;
  remove: (productId: string, variantId: string) => void;
  clear: () => void;
  applyCoupon: (code: string) => CouponCheck;
  removeCoupon: () => void;
  setTip: (tip: number) => void;
  toggleInstruction: (instruction: string) => void;
  setNote: (note: string) => void;
  setSubstitution: (s: SubstitutionPreference) => void;
  setUseWallet: (v: boolean) => void;
}

const sameLine = (l: CartLine, productId: string, variantId: string) => l.productId === productId && l.variantId === variantId;

export const useCartStore = registerStore(
  create<CartState>()(
    persist(
      (set, get) => ({
        lines: [],
        tip: 0,
        instructions: [],
        note: '',
        substitution: 'best_match',
        useWallet: false,
        add: (productId, variantId) => {
          const product = getProduct(productId);
          if (!product) return;
          const vid = variantId ?? product.variants.find((v) => v.inStock)?.id ?? product.variants[0].id;
          const existing = get().lines.find((l) => sameLine(l, productId, vid));
          get().setQty(productId, vid, (existing?.qty ?? 0) + 1);
        },
        setQty: (productId, variantId, qty) => {
          const max = getProduct(productId)?.maxQty ?? 6;
          const next = Math.max(0, Math.min(max, qty));
          set((s) => {
            const exists = s.lines.some((l) => sameLine(l, productId, variantId));
            if (next === 0) return { lines: s.lines.filter((l) => !sameLine(l, productId, variantId)) };
            return {
              lines: exists
                ? s.lines.map((l) => (sameLine(l, productId, variantId) ? { ...l, qty: next } : l))
                : [...s.lines, { productId, variantId, qty: next }],
            };
          });
        },
        increment: (productId, variantId) => get().setQty(productId, variantId, (get().lines.find((l) => sameLine(l, productId, variantId))?.qty ?? 0) + 1),
        decrement: (productId, variantId) => get().setQty(productId, variantId, (get().lines.find((l) => sameLine(l, productId, variantId))?.qty ?? 0) - 1),
        remove: (productId, variantId) => get().setQty(productId, variantId, 0),
        clear: () => set({ lines: [], couponCode: undefined, tip: 0, instructions: [], note: '', useWallet: false }),
        applyCoupon: (code) => {
          const coupon = COUPONS.find((c) => c.code === code.trim().toUpperCase());
          const itemTotal = computeBill({ lines: get().lines }).itemTotal;
          const isFirstOrder = useOrderStore.getState().orders.length === 0;
          const result = checkCoupon(coupon, itemTotal, { isFirstOrder });
          if (result.ok && coupon) set({ couponCode: coupon.code });
          return result;
        },
        removeCoupon: () => set({ couponCode: undefined }),
        setTip: (tip) => set({ tip: Math.max(0, tip) }),
        toggleInstruction: (instruction) =>
          set((s) => ({ instructions: s.instructions.includes(instruction) ? s.instructions.filter((i) => i !== instruction) : [...s.instructions, instruction] })),
        setNote: (note) => set({ note }),
        setSubstitution: (substitution) => set({ substitution }),
        setUseWallet: (useWallet) => set({ useWallet }),
      }),
      { name: 'fh-cart', storage: jsonStorage(), skipHydration: true },
    ),
  ),
);

/** Quantity of one product variant in the cart (0 when absent). */
export function useCartQty(productId: string, variantId: string): number {
  return useCartStore((s) => s.lines.find((l) => sameLine(l, productId, variantId))?.qty ?? 0);
}

/** Total quantity of a product across all its variants. */
export function useProductCartQty(productId: string): number {
  return useCartStore((s) => s.lines.reduce((n, l) => (l.productId === productId ? n + l.qty : n), 0));
}

export function useCartBill(): Bill {
  const lines = useCartStore((s) => s.lines);
  const couponCode = useCartStore((s) => s.couponCode);
  const tip = useCartStore((s) => s.tip);
  const useWallet = useCartStore((s) => s.useWallet);
  const walletBalance = useWalletStore((s) => s.balance);
  const orderCount = useOrderStore((s) => s.orders.length);
  return useMemo(
    () => computeBill({ lines, coupon: COUPONS.find((c) => c.code === couponCode), tip, useWallet, walletBalance, isFirstOrder: orderCount === 0 }),
    [lines, couponCode, tip, useWallet, walletBalance, orderCount],
  );
}

// ---------- Wishlist & compare ----------

interface WishlistState {
  ids: string[];
  compareIds: string[];
  toggle: (productId: string) => boolean;
  /** Returns an error message if the compare list is full. */
  toggleCompare: (productId: string) => string | undefined;
  clearCompare: () => void;
  reset: () => void;
}

export const MAX_COMPARE = 3;

export const useWishlistStore = registerStore(
  create<WishlistState>()(
    persist(
      (set, get) => ({
        ids: [],
        compareIds: [],
        toggle: (productId) => {
          const has = get().ids.includes(productId);
          set((s) => ({ ids: has ? s.ids.filter((x) => x !== productId) : [productId, ...s.ids] }));
          return !has;
        },
        toggleCompare: (productId) => {
          const s = get();
          if (s.compareIds.includes(productId)) {
            set({ compareIds: s.compareIds.filter((x) => x !== productId) });
            return undefined;
          }
          if (s.compareIds.length >= MAX_COMPARE) return `You can compare up to ${MAX_COMPARE} products. Remove one first.`;
          set({ compareIds: [...s.compareIds, productId] });
          return undefined;
        },
        clearCompare: () => set({ compareIds: [] }),
        reset: () => set({ ids: [], compareIds: [] }),
      }),
      { name: 'fh-wishlist', storage: jsonStorage(), skipHydration: true },
    ),
  ),
);

export const useIsWishlisted = (productId: string) => useWishlistStore((s) => s.ids.includes(productId));

// ---------- Orders ----------

export interface PlaceOrderInput {
  address: Address;
  paymentMethod: PaymentMethod;
  slot: DeliverySlot;
}

interface OrderState {
  orders: Order[];
  placeOrder: (input: PlaceOrderInput) => Order | undefined;
  /** Moves a live order one step forward. Returns the new status. */
  advance: (orderId: string) => OrderStatus | undefined;
  cancel: (orderId: string, reason: string) => void;
  requestRefund: (orderId: string, req: Pick<RefundRequest, 'reason' | 'note' | 'photos' | 'amount'>) => void;
  rate: (orderId: string, rating: NonNullable<Order['rating']>) => void;
  /** Adds an old order's items to the cart. Returns how many items could not be added. */
  reorder: (orderId: string) => number;
  reset: (seed: boolean) => void;
}

export const useOrderStore = registerStore(
  create<OrderState>()(
    persist(
      (set, get) => ({
        orders: [],
        placeOrder: ({ address, paymentMethod, slot }) => {
          const cart = useCartStore.getState();
          const user = useAuthStore.getState().user;
          if (!cart.lines.length) return undefined;
          const wallet = useWalletStore.getState();
          const payWithWallet = paymentMethod === 'wallet';
          const bill = computeBill({
            lines: cart.lines,
            coupon: COUPONS.find((c) => c.code === cart.couponCode),
            tip: cart.tip,
            useWallet: cart.useWallet && !payWithWallet,
            walletBalance: wallet.balance,
            isFirstOrder: get().orders.length === 0,
          });
          const first = getProduct(cart.lines[0].productId);
          const store = STORES.find((s) => s.id === first?.storeId) ?? STORES[0];
          const at = nowIso();
          const order: Order = {
            id: makeId('order'),
            number: makeOrderNumber(),
            customerId: user?.id ?? 'guest',
            customerName: user?.name ?? address.name,
            customerPhone: user?.phone ?? address.phone,
            placedAt: at,
            status: 'placed',
            items: cart.lines.flatMap((line) => {
              const product = getProduct(line.productId);
              const variant = getVariant(line.productId, line.variantId);
              return product && variant
                ? [{ productId: product.id, variantId: variant.id, name: product.name, variantLabel: variant.label, image: product.image, qty: line.qty, price: variant.price, mrp: variant.mrp }]
                : [];
            }),
            bill,
            address,
            payment: { method: paymentMethod, status: paymentMethod === 'cod' ? 'pending' : 'paid', reference: paymentMethod === 'cod' ? undefined : `TXN${Date.now().toString().slice(-8)}` },
            slot,
            storeId: store.id,
            deliveryOtp: makeOtp(4),
            timeline: [{ status: 'placed', at }],
            etaMin: store.etaMin,
            instructions: cart.instructions,
            note: cart.note || undefined,
            substitution: cart.substitution,
            couponCode: cart.couponCode,
          };
          if (bill.walletUsed > 0) wallet.debit(bill.walletUsed, `Paid for order ${order.number}`, 'Wallet balance used');
          if (payWithWallet) wallet.debit(bill.total, `Paid for order ${order.number}`);
          wallet.earnPoints(Math.round(bill.itemTotal * DEFAULT_SETTINGS.pointsPerRupee), `Order ${order.number}`);
          useNotificationStore.getState().push({ kind: 'order', title: 'Order placed', body: `${order.number} is with ${store.name}. Arriving in about ${store.etaMin} minutes.`, href: `/order/${order.id}/track` });
          set((s) => ({ orders: [order, ...s.orders] }));
          cart.clear();
          return order;
        },
        advance: (orderId) => {
          const order = get().orders.find((o) => o.id === orderId);
          if (!order || !isActiveOrder(order.status)) return order?.status;
          const next = ORDER_FLOW[ORDER_FLOW.indexOf(order.status) + 1];
          if (!next) return order.status;
          const at = nowIso();
          set((s) => ({
            orders: s.orders.map((o) =>
              o.id === orderId
                ? {
                    ...o,
                    status: next,
                    timeline: [...o.timeline, { status: next, at }],
                    riderId: next === 'out_for_delivery' ? (o.riderId ?? 'rider-201') : o.riderId,
                    deliveredAt: next === 'delivered' ? at : o.deliveredAt,
                    payment: next === 'delivered' ? { ...o.payment, status: 'paid' } : o.payment,
                  }
                : o,
            ),
          }));
          if (next === 'out_for_delivery' || next === 'delivered') {
            useNotificationStore.getState().push({
              kind: 'order',
              title: next === 'delivered' ? 'Order delivered' : 'Your order is on the way',
              body: next === 'delivered' ? `${order.number} was delivered. Rate it to earn 10 points.` : `${order.number} has left the store.`,
              href: next === 'delivered' ? `/order/${order.id}` : `/order/${order.id}/track`,
            });
          }
          return next;
        },
        cancel: (orderId, reason) => {
          const order = get().orders.find((o) => o.id === orderId);
          if (!order) return;
          const refundToWallet = order.payment.method !== 'cod' ? order.bill.total + order.bill.walletUsed : order.bill.walletUsed;
          if (refundToWallet > 0) useWalletStore.getState().credit(refundToWallet, `Refund for order ${order.number}`, 'Order cancelled');
          set((s) => ({
            orders: s.orders.map((o) =>
              o.id === orderId
                ? { ...o, status: 'cancelled', cancelReason: reason, timeline: [...o.timeline, { status: 'cancelled', at: nowIso() }], payment: { ...o.payment, status: o.payment.method === 'cod' ? 'pending' : 'refunded' } }
                : o,
            ),
          }));
        },
        requestRefund: (orderId, req) =>
          set((s) => ({
            orders: s.orders.map((o) => (o.id === orderId ? { ...o, refund: { ...req, id: makeId('ref'), status: 'requested', requestedAt: nowIso() } } : o)),
          })),
        rate: (orderId, rating) => {
          const already = get().orders.find((o) => o.id === orderId)?.rating;
          set((s) => ({ orders: s.orders.map((o) => (o.id === orderId ? { ...o, rating } : o)) }));
          if (!already) useWalletStore.getState().earnPoints(10, 'Rated an order');
        },
        reorder: (orderId) => {
          const order = get().orders.find((o) => o.id === orderId);
          if (!order) return 0;
          let skipped = 0;
          for (const item of order.items) {
            const variant = getVariant(item.productId, item.variantId);
            if (!variant?.inStock) {
              skipped += 1;
              continue;
            }
            const cart = useCartStore.getState();
            const current = cart.lines.find((l) => sameLine(l, item.productId, item.variantId))?.qty ?? 0;
            cart.setQty(item.productId, item.variantId, current + item.qty);
          }
          return skipped;
        },
        reset: (seed) => set({ orders: seed ? SEED_ORDERS.filter((o) => o.customerId === DEMO_USER.id) : [] }),
      }),
      { name: 'fh-orders', storage: jsonStorage(), skipHydration: true },
    ),
  ),
);

export const useOrder = (orderId: string | undefined) => useOrderStore((s) => s.orders.find((o) => o.id === orderId));
export const useActiveOrder = () => useOrderStore((s) => s.orders.find((o) => isActiveOrder(o.status)));

/** Product ids from past orders, most recent first, for the "Buy again" rail. */
export function useBuyAgainIds(limit = 12): string[] {
  const orders = useOrderStore((s) => s.orders);
  return useMemo(() => {
    const seen = new Set<string>();
    for (const o of orders) if (o.status === 'delivered') for (const item of o.items) seen.add(item.productId);
    return [...seen].filter((id) => !!getProduct(id)).slice(0, limit);
  }, [orders, limit]);
}

// ---------- Chat ----------

const AUTO_REPLIES: Record<ChatThread['with'], string[]> = {
  support: ['Thanks for writing in. Let me check that for you.', 'Got it. I have noted this on your account and will update you here.', 'Is there anything else I can help with?'],
  store: ['Sure, we can do that.', 'Yes, it is in stock today.', 'Noted. We will pack it that way.'],
  rider: ['Okay, will do.', 'I am two minutes away.', 'Reached. I am at the gate.'],
  customer: ['Okay, thank you.', 'Please call when you reach.'],
};

interface ChatState {
  threads: ChatThread[];
  send: (threadId: string, text: string, image?: string) => void;
  markRead: (threadId: string) => void;
  open: (thread: Omit<ChatThread, 'messages' | 'unread'>) => string;
  reset: (seed: boolean) => void;
}

export const useChatStore = registerStore(
  create<ChatState>()(
    persist(
      (set, get) => ({
        threads: [],
        send: (threadId, text, image) => {
          const thread = get().threads.find((t) => t.id === threadId);
          if (!thread || (!text.trim() && !image)) return;
          const append = (from: 'me' | 'them', body: string, img?: string, unread = 0) =>
            set((s) => ({
              threads: s.threads.map((t) =>
                t.id === threadId ? { ...t, unread: t.unread + unread, messages: [...t.messages, { id: makeId('m'), from, text: body, at: nowIso(), image: img }] } : t,
              ),
            }));
          append('me', text.trim(), image);
          const replies = AUTO_REPLIES[thread.with];
          const reply = replies[thread.messages.filter((m) => m.from === 'me').length % replies.length];
          setTimeout(() => append('them', reply), 1400);
        },
        markRead: (threadId) => set((s) => ({ threads: s.threads.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t)) })),
        open: (thread) => {
          if (!get().threads.some((t) => t.id === thread.id)) set((s) => ({ threads: [{ ...thread, unread: 0, messages: [] }, ...s.threads] }));
          return thread.id;
        },
        reset: (seed) => set({ threads: seed ? SEED_CHATS : SEED_CHATS.slice(0, 1).map((t) => ({ ...t, unread: 0, messages: [] })) }),
      }),
      { name: 'fh-chat', storage: jsonStorage(), skipHydration: true },
    ),
  ),
);

// ---------- Support tickets ----------

interface SupportState {
  tickets: SupportTicket[];
  create: (input: { subject: string; category: TicketCategory; priority: TicketPriority; description: string }) => SupportTicket;
  reply: (ticketId: string, text: string) => void;
  close: (ticketId: string) => void;
  reset: (seed: boolean) => void;
}

export const useSupportStore = registerStore(
  create<SupportState>()(
    persist(
      (set) => ({
        tickets: [],
        create: ({ subject, category, priority, description }) => {
          const ticket: SupportTicket = {
            id: makeId('tkt'),
            number: `TKT-${Math.floor(2300 + Math.random() * 700)}`,
            subject,
            category,
            priority,
            status: 'open',
            createdAt: nowIso(),
            customerName: useAuthStore.getState().user?.name,
            messages: [{ id: makeId('m'), from: 'me', text: description, at: nowIso() }],
          };
          set((s) => ({ tickets: [ticket, ...s.tickets] }));
          return ticket;
        },
        reply: (ticketId, text) =>
          set((s) => ({
            tickets: s.tickets.map((t) => (t.id === ticketId ? { ...t, messages: [...t.messages, { id: makeId('m'), from: 'me', text, at: nowIso() }] } : t)),
          })),
        close: (ticketId) => set((s) => ({ tickets: s.tickets.map((t) => (t.id === ticketId ? { ...t, status: 'closed' } : t)) })),
        reset: (seed) => set({ tickets: seed ? SEED_TICKETS : [] }),
      }),
      { name: 'fh-support', storage: jsonStorage(), skipHydration: true },
    ),
  ),
);

// ---------- Search history ----------

interface SearchState {
  recent: string[];
  addRecent: (term: string) => void;
  removeRecent: (term: string) => void;
  clearRecent: () => void;
}

export const useSearchStore = registerStore(
  create<SearchState>()(
    persist(
      (set) => ({
        recent: [],
        addRecent: (term) => {
          const t = term.trim().toLowerCase();
          if (t.length < 2) return;
          set((s) => ({ recent: [t, ...s.recent.filter((x) => x !== t)].slice(0, 8) }));
        },
        removeRecent: (term) => set((s) => ({ recent: s.recent.filter((x) => x !== term) })),
        clearRecent: () => set({ recent: [] }),
      }),
      { name: 'fh-search', storage: jsonStorage(), skipHydration: true },
    ),
  ),
);

// ---------- Auth ----------

/** Demo rule: any 4-digit code works except 0000, which shows the wrong-code error. */
export const DEMO_OTP_HINT = 'Demo build: enter any 4 digits. 0000 shows the wrong-code state.';

function seedCustomerData(isDemoUser: boolean) {
  useOrderStore.getState().reset(isDemoUser);
  useWalletStore.getState().reset(isDemoUser);
  useNotificationStore.getState().reset(isDemoUser);
  useAddressStore.getState().reset(isDemoUser);
  useChatStore.getState().reset(isDemoUser);
  useSupportStore.getState().reset(isDemoUser);
}

interface AuthState {
  user: User | null;
  isGuest: boolean;
  pendingPhone?: string;
  sessionExpired: boolean;
  startLogin: (phone: string) => void;
  /** Returns whether the code was right and whether a profile still needs to be filled in. */
  verifyOtp: (code: string) => { ok: boolean; isNewUser: boolean; error?: string };
  completeProfile: (input: { name: string; email?: string; referralCode?: string }) => void;
  updateProfile: (patch: Partial<Pick<User, 'name' | 'email' | 'phone'>>) => void;
  continueAsGuest: () => void;
  logout: () => void;
  deleteAccount: () => void;
  setSessionExpired: (v: boolean) => void;
}

export const useAuthStore = registerStore(
  create<AuthState>()(
    persist(
      (set, get) => ({
        user: null,
        isGuest: false,
        sessionExpired: false,
        startLogin: (phone) => set({ pendingPhone: phone.replace(/\D/g, '').slice(-10) }),
        verifyOtp: (code) => {
          const phone = get().pendingPhone;
          if (!phone) return { ok: false, isNewUser: false, error: 'Enter your mobile number first.' };
          if (!/^\d{4}$/.test(code)) return { ok: false, isNewUser: false, error: 'Enter the 4-digit code.' };
          if (code === '0000') return { ok: false, isNewUser: false, error: 'That code is not right. Check the SMS and try again.' };
          const isDemoUser = phone === DEMO_USER.phone;
          seedCustomerData(isDemoUser);
          if (isDemoUser) {
            set({ user: DEMO_USER, isGuest: false, pendingPhone: undefined, sessionExpired: false });
            return { ok: true, isNewUser: false };
          }
          set({
            user: { id: makeId('cust'), name: '', phone, avatarColor: '#0C8346', referralCode: `FRESH${phone.slice(-4)}`, joinedAt: nowIso() },
            isGuest: false,
            pendingPhone: undefined,
            sessionExpired: false,
          });
          return { ok: true, isNewUser: true };
        },
        completeProfile: ({ name, email, referralCode }) => {
          const user = get().user;
          if (!user) return;
          set({ user: { ...user, name: name.trim(), email: email?.trim() || undefined } });
          if (referralCode?.trim()) useWalletStore.getState().credit(DEFAULT_SETTINGS.referralReward, 'Welcome reward', `Referral code ${referralCode.trim().toUpperCase()}`);
        },
        updateProfile: (patch) => set((s) => (s.user ? { user: { ...s.user, ...patch } } : {})),
        continueAsGuest: () => set({ isGuest: true, user: null }),
        logout: () => {
          seedCustomerData(false);
          useCartStore.getState().clear();
          useWishlistStore.getState().reset();
          set({ user: null, isGuest: false, pendingPhone: undefined, sessionExpired: false });
        },
        deleteAccount: () => get().logout(),
        setSessionExpired: (sessionExpired) => set({ sessionExpired }),
      }),
      {
        name: 'fh-auth',
        storage: jsonStorage(),
        skipHydration: true,
        partialize: ({ user, isGuest }) => ({ user, isGuest }) as AuthState,
      },
    ),
  ),
);

export const useIsSignedIn = () => useAuthStore((s) => !!s.user);
