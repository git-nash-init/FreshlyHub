/**
 * FreshlyHub 2.0 Pure TypeScript Reactive Store
 *
 * Compatible with React 18/19 `useSyncExternalStore` on BOTH Web and React Native:
 *   const state = useSyncExternalStore(freshlyStore.subscribe, freshlyStore.getSnapshot, freshlyStore.getSnapshot);
 *
 * SECURITY CONTRACT:
 * - No JWT, refresh token, OTP, or API secret is ever written to localStorage or AsyncStorage.
 * - Production auth must bind a server-issued HttpOnly Secure SameSite cookie adapter
 *   implementing `SessionCookieAdapter` via `configureSessionAdapter(adapter)`.
 */

import { HUB_STORES, PRODUCTS } from '../data/catalog';
import {
  CHAT_THREADS,
  COUPONS,
  DEFAULT_USER,
  DELIVERY_SLOTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REFERRAL_STATS,
  LOYALTY_HISTORY,
  SAMPLE_ADDRESSES,
  SAMPLE_ORDERS,
  SUPPORT_TICKETS,
  WALLET_TRANSACTIONS,
  checkPincodeServiceability,
} from '../data/content';
import type {
  Address,
  CartBillSummary,
  CartItem,
  Currency,
  DraftSnapshot,
  FreshlyStoreState,
  Locale,
  Order,
  OrderItemSnapshot,
  PaymentMethod,
  Product,
  ProductReview,
  RefundRequest,
  SearchFilterState,
  SessionCookieAdapter,
  ThemeMode,
  UiStateMode,
  UserProfile,
} from '../types';
import {
  calculateCouponEligibility,
  sanitizeText,
  validateCodChangeAmount,
  validateQuantityBounds,
} from '../utils/validators';

export const FREE_DELIVERY_THRESHOLD_INR = 299;
export const HANDLING_FEE_INR = 5;
export const MAX_COMPARE_ITEMS = 4;
export const MIN_LOYALTY_CONVERT_POINTS = 100;
export const LOYALTY_POINTS_PER_INR = 2; // 2 points = INR 1

type Listener = () => void;

const listeners = new Set<Listener>();
let sessionAdapter: SessionCookieAdapter | null = null;
let idCounter = 100;

function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

function cloneProducts(): Product[] {
  return PRODUCTS.map((product) => ({
    ...product,
    variants: product.variants.map((v) => ({ ...v })),
    reviews: product.reviews.map((r) => ({ ...r })),
    specs: product.specs.map((s) => ({ ...s })),
    faqs: product.faqs.map((f) => ({ ...f })),
    tags: [...product.tags],
    gallery: [...product.gallery],
  }));
}

export function createInitialState(): FreshlyStoreState {
  return {
    onboardingCompleted: true,
    selectedPreferences: ['Fresh Produce', 'River Fish', 'Local Assam Specials'],
    locale: 'en',
    currency: 'INR',
    theme: 'light',
    uiStateOverride: 'default',
    liteMode: false,
    activePincode: '781003',
    activeHubId: 'hub-gwc',
    addresses: SAMPLE_ADDRESSES.map((a) => ({ ...a })),
    selectedAddressId: SAMPLE_ADDRESSES[0].id,
    user: { ...DEFAULT_USER, preferences: [...DEFAULT_USER.preferences] },
    sessionExpiredDraft: null,
    products: cloneProducts(),
    cart: [
      {
        key: 'prod-rohu-steaks::v-roh-500',
        productId: 'prod-rohu-steaks',
        variantId: 'v-roh-500',
        hubId: 'hub-uzn',
        quantity: 1,
        addedAt: '2026-12-24T16:05:00Z',
      },
      {
        key: 'prod-malai-paneer::v-pan-200',
        productId: 'prod-malai-paneer',
        variantId: 'v-pan-200',
        hubId: 'hub-gwc',
        quantity: 1,
        addedAt: '2026-12-24T16:06:00Z',
      },
    ],
    appliedCouponCode: null,
    selectedDeliverySlotId: DELIVERY_SLOTS[0].id,
    deliveryInstructions: '',
    selectedPaymentMethod: 'upi',
    useWalletBalance: false,
    codChangeFor: null,
    wishlistIds: ['prod-joha-rice', 'prod-bhut-jolokia-pickle', 'prod-lemon'],
    compareIds: ['prod-rohu-steaks', 'prod-katla-whole'],
    restockRequestIds: [],
    orders: SAMPLE_ORDERS.map((o) => ({
      ...o,
      items: o.items.map((i) => ({ ...i })),
      milestones: o.milestones.map((m) => ({ ...m })),
      address: { ...o.address },
      deliverySlot: { ...o.deliverySlot },
      deliveryPartner: o.deliveryPartner ? { ...o.deliveryPartner } : undefined,
    })),
    refundRequests: [],
    walletBalance: 834,
    walletTransactions: WALLET_TRANSACTIONS.map((w) => ({ ...w })),
    loyaltyPoints: 260,
    loyaltyHistory: LOYALTY_HISTORY.map((l) => ({ ...l })),
    referralStats: {
      ...INITIAL_REFERRAL_STATS,
      recentInvites: INITIAL_REFERRAL_STATS.recentInvites.map((r) => ({ ...r })),
    },
    chatThreads: CHAT_THREADS.map((t) => ({
      ...t,
      messages: t.messages.map((m) => ({ ...m })),
    })),
    supportTickets: SUPPORT_TICKETS.map((t) => ({
      ...t,
      replies: t.replies.map((r) => ({ ...r })),
    })),
    notifications: INITIAL_NOTIFICATIONS.map((n) => ({ ...n })),
    searchHistory: ['Rohu steaks', 'Poi xaak', 'Joha rice', 'Assam tea'],
    lastToast: null,
  };
}

let state: FreshlyStoreState = createInitialState();

function emit(next: FreshlyStoreState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

function withToast(
  base: FreshlyStoreState,
  message: string,
  tone: 'success' | 'info' | 'warning' | 'error' = 'info'
): FreshlyStoreState {
  return {
    ...base,
    lastToast: { id: nextId('toast'), message, tone },
  };
}

export function cartKey(productId: string, variantId: string): string {
  return `${productId}::${variantId}`;
}

export function computeCartBill(current: FreshlyStoreState): CartBillSummary {
  const hubMap = new Map(HUB_STORES.map((h) => [h.id, h]));
  const productMap = new Map(current.products.map((p) => [p.id, p]));
  const grouped = new Map<
    string,
    {
      hub: (typeof HUB_STORES)[number];
      items: CartBillSummary['groupedByHub'][number]['items'];
      hubSubtotal: number;
    }
  >();

  let itemCount = 0;
  let subtotal = 0;
  let mrpTotal = 0;
  let hasPhysicalItem = false;
  const cartCategoryIds = new Set<string>();

  for (const item of current.cart) {
    const product = productMap.get(item.productId);
    if (!product) continue;
    const variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
    if (!variant) continue;

    const lineTotal = variant.price * item.quantity;
    const lineMrpTotal = Math.max(variant.mrp, variant.price) * item.quantity;
    itemCount += item.quantity;
    subtotal += lineTotal;
    mrpTotal += lineMrpTotal;
    cartCategoryIds.add(product.categoryId);
    if (product.productType === 'physical') {
      hasPhysicalItem = true;
    }

    const hub = hubMap.get(item.hubId) ?? hubMap.get(product.hubId) ?? HUB_STORES[0];
    const existingGroup = grouped.get(hub.id) ?? {
      hub,
      items: [],
      hubSubtotal: 0,
    };
    existingGroup.items.push({ item, product, variant, lineTotal, lineMrpTotal });
    existingGroup.hubSubtotal += lineTotal;
    grouped.set(hub.id, existingGroup);
  }

  const slot = DELIVERY_SLOTS.find((s) => s.id === current.selectedDeliverySlotId) ?? DELIVERY_SLOTS[0];
  const amountToFreeDelivery = hasPhysicalItem
    ? Math.max(0, FREE_DELIVERY_THRESHOLD_INR - subtotal)
    : 0;
  const baseDeliveryFee =
    itemCount === 0 || !hasPhysicalItem || subtotal >= FREE_DELIVERY_THRESHOLD_INR
      ? 0
      : slot.fee;

  let couponDiscount = 0;
  let couponError: string | null = null;
  let freeDeliveryFromCoupon = false;

  if (current.appliedCouponCode) {
    const coupon = COUPONS.find((c) => c.code === current.appliedCouponCode);
    const completedOrders = current.orders.filter((o) => o.status === 'delivered').length;
    const result = calculateCouponEligibility(coupon, subtotal, baseDeliveryFee, {
      isFirstOrder: completedOrders === 0,
      isMember: current.user.memberTier === 'fresh_club',
      cartCategoryIds: Array.from(cartCategoryIds),
    });
    if (result.eligible) {
      freeDeliveryFromCoupon = result.freeDelivery;
      couponDiscount = result.freeDelivery ? 0 : result.discountAmount;
    } else {
      couponError = result.reason ?? 'Coupon is not eligible for this basket.';
    }
  }

  const deliveryFee = freeDeliveryFromCoupon ? 0 : baseDeliveryFee;
  const handlingFee = itemCount === 0 || !hasPhysicalItem ? 0 : HANDLING_FEE_INR;
  const mrpSavings = Math.max(0, mrpTotal - subtotal);
  const totalBeforeWallet = Math.max(0, subtotal - couponDiscount + deliveryFee + handlingFee);
  const walletApplied = current.useWalletBalance
    ? Math.min(current.walletBalance, totalBeforeWallet)
    : 0;
  const grandTotal = Math.max(0, totalBeforeWallet - walletApplied);
  const totalSavings =
    mrpSavings + couponDiscount + (freeDeliveryFromCoupon ? baseDeliveryFee : 0);
  const loyaltyPointsToEarn = Math.floor(totalBeforeWallet / 10);

  return {
    itemCount,
    uniqueItemCount: current.cart.length,
    mrpTotal,
    subtotal,
    mrpSavings,
    couponCode: current.appliedCouponCode,
    couponDiscount,
    couponError,
    deliveryFee,
    handlingFee,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD_INR,
    amountToFreeDelivery,
    hasFreeDelivery: deliveryFee === 0 && itemCount > 0,
    walletAvailable: current.walletBalance,
    walletApplied,
    totalBeforeWallet,
    grandTotal,
    totalSavings,
    loyaltyPointsToEarn,
    groupedByHub: Array.from(grouped.values()),
  };
}

export function filterAndSortProducts(
  products: Product[],
  filter: Partial<SearchFilterState>
): Product[] {
  const query = (filter.query ?? '').trim().toLowerCase();
  const minRating = filter.minRating ?? 0;

  const filtered = products.filter((p) => {
    if (filter.categoryId && p.categoryId !== filter.categoryId) return false;
    if (filter.subCategoryId && p.subCategoryId !== filter.subCategoryId) return false;
    if (filter.brandId && p.brandId !== filter.brandId) return false;
    if (filter.hubId && p.hubId !== filter.hubId) return false;
    if (filter.vegOnly && !p.isVeg) return false;
    if (filter.inStockOnly && p.stock <= 0) return false;
    if (filter.dealsOnly && !p.isFlashDeal && !p.isDealOfDay && !p.isClearance && p.discountPct < 15) {
      return false;
    }
    if (minRating > 0 && p.rating < minRating) return false;
    if (filter.maxPrice !== null && filter.maxPrice !== undefined && p.price > filter.maxPrice) {
      return false;
    }
    if (query) {
      const haystack = `${p.name} ${p.subtitle} ${p.origin} ${p.freshnessTag} ${p.tags.join(' ')}`.toLowerCase();
      return haystack.includes(query);
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filter.sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating_desc':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'discount_desc':
      sorted.sort((a, b) => b.discountPct - a.discountPct);
      break;
    case 'newest':
      sorted.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival) || b.soldCount - a.soldCount);
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => Number(b.isBestSelling) - Number(a.isBestSelling) || b.soldCount - a.soldCount);
      break;
  }

  return sorted;
}

export const freshlyStore = {
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): FreshlyStoreState {
    return state;
  },

  resetStore(): void {
    emit(createInitialState());
  },

  configureSessionAdapter(adapter: SessionCookieAdapter | null): void {
    sessionAdapter = adapter;
  },

  async verifyServerSession(): Promise<boolean> {
    if (!sessionAdapter) return state.user.isAuthenticated;
    const res = await sessionAdapter.verifySession();
    if (res.authenticated && res.user) {
      emit({ ...state, user: res.user });
      return true;
    }
    emit({
      ...state,
      user: { ...state.user, isAuthenticated: false, isGuest: true },
    });
    return false;
  },

  dismissToast(): void {
    if (state.lastToast) {
      emit({ ...state, lastToast: null });
    }
  },

  // Onboarding & Preferences
  completeOnboarding(preferences?: string[]): void {
    emit(
      withToast(
        {
          ...state,
          onboardingCompleted: true,
          selectedPreferences: preferences && preferences.length > 0 ? preferences : state.selectedPreferences,
        },
        'Welcome to FreshlyHub. Showing your nearest Assam hub.',
        'success'
      )
    );
  },

  togglePreference(label: string): void {
    const exists = state.selectedPreferences.includes(label);
    const nextPrefs = exists
      ? state.selectedPreferences.filter((p) => p !== label)
      : [...state.selectedPreferences, label];
    emit({ ...state, selectedPreferences: nextPrefs });
  },

  // Locale, Currency, Theme, 10 UI States, Lite Mode
  setLocale(locale: Locale): void {
    emit({ ...state, locale });
  },

  setCurrency(currency: Currency): void {
    emit({ ...state, currency });
  },

  setTheme(theme: ThemeMode): void {
    emit({ ...state, theme });
  },

  toggleTheme(): void {
    emit({ ...state, theme: state.theme === 'light' ? 'dark' : 'light' });
  },

  setUiStateOverride(mode: UiStateMode): void {
    emit({ ...state, uiStateOverride: mode });
  },

  setLiteMode(enabled: boolean): void {
    emit(
      withToast(
        { ...state, liteMode: enabled },
        enabled
          ? 'Lite Mode active. Photos paused to save mobile data.'
          : 'Full photography restored.',
        'info'
      )
    );
  },

  // Location & Hub Selection
  setActiveHub(hubId: string): void {
    const hub = HUB_STORES.find((h) => h.id === hubId);
    if (!hub) return;
    emit(
      withToast(
        { ...state, activeHubId: hub.id, activePincode: hub.pincode },
        `Switched to ${hub.name} (${hub.etaMins} mins).`,
        'success'
      )
    );
  },

  setActivePincode(rawPincode: string): { serviceable: boolean; note: string; etaMins: number } {
    const check = checkPincodeServiceability(rawPincode);
    if (check.serviceable) {
      emit(
        withToast(
          {
            ...state,
            activePincode: check.pincode,
            activeHubId: check.hubId || state.activeHubId,
          },
          `Delivering to ${check.area} (${check.pincode}) in ~${check.etaMins} mins.`,
          'success'
        )
      );
    } else {
      emit(withToast({ ...state, activePincode: check.pincode }, check.note, 'warning'));
    }
    return { serviceable: check.serviceable, note: check.note, etaMins: check.etaMins };
  },

  addAddress(input: Omit<Address, 'id'>): Address {
    const created: Address = {
      ...input,
      id: nextId('addr'),
      recipientName: sanitizeText(input.recipientName, 80),
      line1: sanitizeText(input.line1, 140),
      line2: input.line2 ? sanitizeText(input.line2, 120) : undefined,
      landmark: input.landmark ? sanitizeText(input.landmark, 100) : undefined,
    };
    const nextList = created.isDefaultShipping
      ? state.addresses.map((a) => ({ ...a, isDefaultShipping: false }))
      : [...state.addresses];
    nextList.unshift(created);
    emit(
      withToast(
        {
          ...state,
          addresses: nextList,
          selectedAddressId: created.id,
          activePincode: created.pincode,
        },
        'New delivery address saved.',
        'success'
      )
    );
    return created;
  },

  selectAddress(addressId: string): void {
    const found = state.addresses.find((a) => a.id === addressId);
    if (!found) return;
    const check = checkPincodeServiceability(found.pincode);
    emit({
      ...state,
      selectedAddressId: found.id,
      activePincode: found.pincode,
      activeHubId: check.hubId || state.activeHubId,
    });
  },

  deleteAddress(addressId: string): void {
    if (state.addresses.length <= 1) {
      emit(withToast(state, 'Keep at least one delivery address in your book.', 'warning'));
      return;
    }
    const nextList = state.addresses.filter((a) => a.id !== addressId);
    const nextSelected =
      state.selectedAddressId === addressId ? nextList[0].id : state.selectedAddressId;
    emit({ ...state, addresses: nextList, selectedAddressId: nextSelected });
  },

  // Auth & Session Expired Draft Preservation
  signInWithPhone(phone: string, name?: string): void {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    const nextUser: UserProfile = {
      ...state.user,
      phone: cleanPhone || state.user.phone,
      name: name ? sanitizeText(name, 80) : state.user.name,
      isGuest: false,
      isAuthenticated: true,
    };
    emit(withToast({ ...state, user: nextUser }, 'Signed in securely.', 'success'));
  },

  signInAsGuest(): void {
    emit(
      withToast(
        {
          ...state,
          user: { ...state.user, isGuest: true, isAuthenticated: false },
        },
        'Browsing as guest. Sign in at checkout to use Wallet.',
        'info'
      )
    );
  },

  async signOut(): Promise<void> {
    if (sessionAdapter) {
      await sessionAdapter.signOut();
    }
    emit(
      withToast(
        {
          ...state,
          user: { ...state.user, isAuthenticated: false, isGuest: true },
          useWalletBalance: false,
        },
        'Signed out cleanly. Cart kept for your next visit.',
        'info'
      )
    );
  },

  updateProfile(patch: Partial<Pick<UserProfile, 'name' | 'email' | 'phone' | 'marketingOptIn'>>): void {
    emit(
      withToast(
        {
          ...state,
          user: {
            ...state.user,
            name: patch.name !== undefined ? sanitizeText(patch.name, 80) : state.user.name,
            email: patch.email !== undefined ? sanitizeText(patch.email, 120) : state.user.email,
            phone: patch.phone !== undefined ? sanitizeText(patch.phone, 20) : state.user.phone,
            marketingOptIn: patch.marketingOptIn ?? state.user.marketingOptIn,
          },
        },
        'Profile details updated.',
        'success'
      )
    );
  },

  simulateSessionExpire(draft?: Partial<DraftSnapshot>): void {
    const snapshot: DraftSnapshot = {
      savedAt: new Date().toISOString(),
      route: draft?.route ?? '/checkout',
      couponCode: state.appliedCouponCode,
      deliveryInstructions: state.deliveryInstructions,
      formValues: draft?.formValues ?? {},
      note: draft?.note ?? 'Checkout progress preserved safely before sign-out.',
    };
    emit({
      ...state,
      user: { ...state.user, isAuthenticated: false },
      sessionExpiredDraft: snapshot,
      uiStateOverride: 'session-expired',
    });
  },

  restoreSessionAndDraft(): DraftSnapshot | null {
    const draft = state.sessionExpiredDraft;
    emit(
      withToast(
        {
          ...state,
          user: { ...state.user, isAuthenticated: true, isGuest: false },
          appliedCouponCode: draft?.couponCode ?? state.appliedCouponCode,
          deliveryInstructions: draft?.deliveryInstructions ?? state.deliveryInstructions,
          sessionExpiredDraft: null,
          uiStateOverride: 'default',
        },
        'Session restored along with your saved basket and notes.',
        'success'
      )
    );
    return draft;
  },

  // Cart & Coupons
  addToCart(productId: string, variantId?: string, qtyDelta = 1): boolean {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return false;
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    if (!variant) return false;

    const key = cartKey(product.id, variant.id);
    const existing = state.cart.find((item) => item.key === key);
    const desired = (existing?.quantity ?? 0) + qtyDelta;
    const check = validateQuantityBounds(desired, product.moq, product.maxQty, variant.stock);
    if (!check.valid) {
      emit(withToast(state, check.error ?? 'Cannot add more of this item.', 'warning'));
      return false;
    }

    const nextCart: CartItem[] = existing
      ? state.cart.map((item) => (item.key === key ? { ...item, quantity: desired } : item))
      : [
          ...state.cart,
          {
            key,
            productId: product.id,
            variantId: variant.id,
            hubId: product.hubId,
            quantity: Math.max(desired, product.moq),
            addedAt: new Date().toISOString(),
          },
        ];

    emit(
      withToast(
        { ...state, cart: nextCart },
        `${product.name} (${variant.label}) added to basket.`,
        'success'
      )
    );
    return true;
  },

  setCartQuantity(productId: string, variantId: string, quantity: number): boolean {
    const key = cartKey(productId, variantId);
    if (quantity <= 0) {
      this.removeFromCart(key);
      return true;
    }
    const product = state.products.find((p) => p.id === productId);
    if (!product) return false;
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    if (!variant) return false;

    const check = validateQuantityBounds(quantity, product.moq, product.maxQty, variant.stock);
    if (!check.valid) {
      emit(withToast(state, check.error ?? 'Quantity limit reached.', 'warning'));
      return false;
    }

    const existing = state.cart.find((i) => i.key === key);
    const nextCart = existing
      ? state.cart.map((i) => (i.key === key ? { ...i, quantity } : i))
      : [
          ...state.cart,
          {
            key,
            productId,
            variantId: variant.id,
            hubId: product.hubId,
            quantity,
            addedAt: new Date().toISOString(),
          },
        ];
    emit({ ...state, cart: nextCart });
    return true;
  },

  decrementCartItem(productId: string, variantId?: string): void {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    if (!variant) return;
    const key = cartKey(product.id, variant.id);
    const existing = state.cart.find((i) => i.key === key);
    if (!existing) return;
    const nextQty = existing.quantity - 1;
    if (nextQty < product.moq) {
      this.removeFromCart(key);
    } else {
      this.setCartQuantity(product.id, variant.id, nextQty);
    }
  },

  removeFromCart(key: string): void {
    const nextCart = state.cart.filter((item) => item.key !== key);
    emit(withToast({ ...state, cart: nextCart }, 'Item removed from basket.', 'info'));
  },

  clearCart(): void {
    emit({ ...state, cart: [], appliedCouponCode: null, useWalletBalance: false });
  },

  applyCoupon(rawCode: string): { ok: boolean; message: string } {
    const code = sanitizeText(rawCode, 30).toUpperCase();
    const coupon = COUPONS.find((c) => c.code === code);
    const bill = computeCartBill({ ...state, appliedCouponCode: null });
    const completedOrders = state.orders.filter((o) => o.status === 'delivered').length;
    const cartCategoryIds = state.cart
      .map((ci) => state.products.find((p) => p.id === ci.productId)?.categoryId)
      .filter((cid): cid is string => Boolean(cid));

    const eligibility = calculateCouponEligibility(coupon, bill.subtotal, bill.deliveryFee, {
      isFirstOrder: completedOrders === 0,
      isMember: state.user.memberTier === 'fresh_club',
      cartCategoryIds,
    });

    if (!eligibility.eligible) {
      const msg = eligibility.reason ?? 'Coupon is not valid for your basket.';
      emit(withToast(state, msg, 'warning'));
      return { ok: false, message: msg };
    }

    const msg = eligibility.freeDelivery
      ? `${code} applied. Express delivery is now free.`
      : `${code} applied. Saving ₹${eligibility.discountAmount} on this order.`;
    emit(withToast({ ...state, appliedCouponCode: code }, msg, 'success'));
    return { ok: true, message: msg };
  },

  removeCoupon(): void {
    emit(withToast({ ...state, appliedCouponCode: null }, 'Coupon removed.', 'info'));
  },

  setDeliverySlot(slotId: string): void {
    if (DELIVERY_SLOTS.some((s) => s.id === slotId)) {
      emit({ ...state, selectedDeliverySlotId: slotId });
    }
  },

  setDeliveryInstructions(text: string): void {
    emit({ ...state, deliveryInstructions: sanitizeText(text, 240) });
  },

  setPaymentMethod(method: PaymentMethod): void {
    emit({ ...state, selectedPaymentMethod: method });
  },

  setUseWalletBalance(enabled: boolean): void {
    emit({ ...state, useWalletBalance: enabled });
  },

  setCodChangeFor(amount: number | null): void {
    emit({ ...state, codChangeFor: amount });
  },

  // Wishlist, Compare, Restock
  toggleWishlist(productId: string): void {
    const exists = state.wishlistIds.includes(productId);
    const wishlistIds = exists
      ? state.wishlistIds.filter((id) => id !== productId)
      : [productId, ...state.wishlistIds];
    emit(
      withToast(
        { ...state, wishlistIds },
        exists ? 'Removed from wishlist.' : 'Saved to wishlist.',
        'info'
      )
    );
  },

  toggleCompare(productId: string): boolean {
    const exists = state.compareIds.includes(productId);
    if (exists) {
      emit({ ...state, compareIds: state.compareIds.filter((id) => id !== productId) });
      return true;
    }
    if (state.compareIds.length >= MAX_COMPARE_ITEMS) {
      emit(
        withToast(
          state,
          `You can compare up to ${MAX_COMPARE_ITEMS} items at a time.`,
          'warning'
        )
      );
      return false;
    }
    emit(
      withToast(
        { ...state, compareIds: [...state.compareIds, productId] },
        'Added to compare tray.',
        'success'
      )
    );
    return true;
  },

  requestRestock(productId: string): void {
    if (state.restockRequestIds.includes(productId)) return;
    emit(
      withToast(
        { ...state, restockRequestIds: [...state.restockRequestIds, productId] },
        'Restock alert enabled. We will ping you when the next batch arrives.',
        'success'
      )
    );
  },

  // Orders & Reviews
  placeOrder(): { ok: boolean; order?: Order; error?: string } {
    const bill = computeCartBill(state);
    if (bill.itemCount === 0) {
      return { ok: false, error: 'Your basket is empty.' };
    }
    if (state.selectedPaymentMethod === 'cod') {
      const codCheck = validateCodChangeAmount(bill.grandTotal, state.codChangeFor);
      if (!codCheck.valid) {
        emit(withToast(state, codCheck.error ?? 'Check COD change amount.', 'warning'));
        return { ok: false, error: codCheck.error };
      }
    }

    const address =
      state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0];
    const slot =
      DELIVERY_SLOTS.find((s) => s.id === state.selectedDeliverySlotId) ?? DELIVERY_SLOTS[0];
    const primaryHub = HUB_STORES.find((h) => h.id === state.activeHubId) ?? HUB_STORES[0];

    const items: OrderItemSnapshot[] = [];
    for (const group of bill.groupedByHub) {
      for (const row of group.items) {
        items.push({
          productId: row.product.id,
          variantId: row.variant.id,
          name: row.product.name,
          variantLabel: row.variant.label,
          hubId: group.hub.id,
          hubName: group.hub.name,
          quantity: row.item.quantity,
          unitPrice: row.variant.price,
          mrp: row.variant.mrp,
          imageUrl: row.product.imageUrl,
          fallbackColor: row.product.fallbackColor,
          fallbackLabel: row.product.fallbackLabel,
          productType: row.product.productType,
        });
      }
    }

    const orderNumber = `FH-2026-${Math.floor(2100 + Math.random() * 7800)}`;
    const otpPin = String(Math.floor(1000 + Math.random() * 9000));
    const nowIso = new Date().toISOString();
    const newOrder: Order = {
      id: nextId('ord'),
      orderNumber,
      status: 'confirmed',
      placedAt: nowIso,
      updatedAt: nowIso,
      hubId: primaryHub.id,
      hubName: primaryHub.name,
      items,
      address: { ...address },
      deliverySlot: { ...slot },
      paymentMethod: state.selectedPaymentMethod,
      paymentStatus: state.selectedPaymentMethod === 'cod' || state.selectedPaymentMethod === 'offline' ? 'pending' : 'paid',
      subtotal: bill.subtotal,
      mrpSavings: bill.mrpSavings,
      couponCode: bill.couponError ? null : bill.couponCode,
      couponDiscount: bill.couponDiscount,
      deliveryFee: bill.deliveryFee,
      handlingFee: bill.handlingFee,
      walletApplied: bill.walletApplied,
      totalAmount: bill.totalBeforeWallet,
      codChangeFor: state.selectedPaymentMethod === 'cod' ? state.codChangeFor : null,
      deliveryInstructions: state.deliveryInstructions,
      otpPin,
      milestones: [
        {
          status: 'pending',
          label: 'Order received',
          description: `Queued at ${primaryHub.name}.`,
          timestamp: 'Just now',
          completed: true,
          active: false,
        },
        {
          status: 'confirmed',
          label: 'Confirmed & picking',
          description: `Checking ${bill.itemCount} item(s) across chilled bins.`,
          timestamp: 'Just now',
          completed: false,
          active: true,
        },
        {
          status: 'packaging',
          label: 'Packing with ice gel',
          description: 'Insulated kraft bag sealing.',
          timestamp: 'Est. +4 mins',
          completed: false,
          active: false,
        },
        {
          status: 'out_for_delivery',
          label: 'Out for delivery',
          description: 'EV rider dispatch from hub.',
          timestamp: `Est. +${Math.max(6, primaryHub.etaMins - 5)} mins`,
          completed: false,
          active: false,
        },
        {
          status: 'delivered',
          label: 'Delivered at doorstep',
          description: `Handover OTP ${otpPin}.`,
          timestamp: `Est. +${primaryHub.etaMins} mins`,
          completed: false,
          active: false,
        },
      ],
    };

    let walletBalance = state.walletBalance;
    let walletTransactions = state.walletTransactions;
    if (bill.walletApplied > 0) {
      walletBalance = Math.max(0, walletBalance - bill.walletApplied);
      walletTransactions = [
        {
          id: nextId('wtx'),
          type: 'debit',
          source: 'order_payment',
          title: `Order ${orderNumber}`,
          description: 'Applied during checkout',
          amount: bill.walletApplied,
          balanceAfter: walletBalance,
          referenceId: orderNumber,
          createdAt: nowIso,
        },
        ...walletTransactions,
      ];
    }

    const earnedPoints = bill.loyaltyPointsToEarn;
    const loyaltyPoints = state.loyaltyPoints + earnedPoints;
    const loyaltyHistory =
      earnedPoints > 0
        ? [
            {
              id: nextId('lyl'),
              type: 'earned' as const,
              title: `Points from ${orderNumber}`,
              points: earnedPoints,
              referenceId: orderNumber,
              createdAt: nowIso,
            },
            ...state.loyaltyHistory,
          ]
        : state.loyaltyHistory;

    const notifications = [
      {
        id: nextId('ntf'),
        kind: 'order' as const,
        title: `Order ${orderNumber} confirmed`,
        body: `${primaryHub.name} is picking your basket. Handover OTP: ${otpPin}.`,
        createdAt: 'Just now',
        read: false,
        targetRoute: `/track/${newOrder.id}`,
      },
      ...state.notifications,
    ];

    emit(
      withToast(
        {
          ...state,
          orders: [newOrder, ...state.orders],
          cart: [],
          appliedCouponCode: null,
          useWalletBalance: false,
          codChangeFor: null,
          walletBalance,
          walletTransactions,
          loyaltyPoints,
          loyaltyHistory,
          notifications,
        },
        `Order ${orderNumber} placed. Handover OTP is ${otpPin}.`,
        'success'
      )
    );

    return { ok: true, order: newOrder };
  },

  cancelOrder(orderId: string, reason: string): boolean {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return false;
    if (order.status !== 'pending' && order.status !== 'confirmed') {
      emit(
        withToast(
          state,
          'This order is already being packed or dispatched. Message support for help.',
          'warning'
        )
      );
      return false;
    }

    const cleanReason = sanitizeText(reason || 'Changed my mind', 200);
    const shouldRefund = order.paymentStatus === 'paid';
    const walletBalance = shouldRefund ? state.walletBalance + order.totalAmount : state.walletBalance;
    const walletTransactions = shouldRefund
      ? [
          {
            id: nextId('wtx'),
            type: 'credit' as const,
            source: 'refund' as const,
            title: `Refund for ${order.orderNumber}`,
            description: 'Instant cancellation refund',
            amount: order.totalAmount,
            balanceAfter: walletBalance,
            referenceId: order.orderNumber,
            createdAt: new Date().toISOString(),
          },
          ...state.walletTransactions,
        ]
      : state.walletTransactions;

    const orders = state.orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status: 'canceled' as const,
            paymentStatus: shouldRefund ? ('refunded' as const) : o.paymentStatus,
            cancellationReason: cleanReason,
            updatedAt: new Date().toISOString(),
          }
        : o
    );

    emit(
      withToast(
        { ...state, orders, walletBalance, walletTransactions },
        shouldRefund
          ? `Order ${order.orderNumber} canceled. ₹${order.totalAmount} refunded to Wallet.`
          : `Order ${order.orderNumber} canceled.`,
        'info'
      )
    );
    return true;
  },

  reorder(orderId: string): number {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return 0;
    let added = 0;
    for (const item of order.items) {
      if (this.addToCart(item.productId, item.variantId, item.quantity)) {
        added += 1;
      }
    }
    if (added > 0) {
      emit(withToast(state, `Added ${added} item(s) from ${order.orderNumber} to your basket.`, 'success'));
    }
    return added;
  },

  submitRefundRequest(input: Omit<RefundRequest, 'id' | 'status' | 'createdAt'>): RefundRequest {
    const req: RefundRequest = {
      ...input,
      id: nextId('rfd'),
      reason: sanitizeText(input.reason, 120),
      details: sanitizeText(input.details, 400),
      status: 'requested',
      createdAt: new Date().toISOString(),
    };
    emit(
      withToast(
        { ...state, refundRequests: [req, ...state.refundRequests] },
        'Refund request logged. Hub quality desk responds within 2 hours.',
        'success'
      )
    );
    return req;
  },

  submitProductReview(productId: string, rating: number, comment: string, authorName?: string): ProductReview | null {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return null;
    const clampedRating = Math.max(1, Math.min(5, Math.round(rating)));
    const review: ProductReview = {
      id: nextId('rev'),
      productId,
      authorName: sanitizeText(authorName || state.user.name, 60) || 'FreshlyHub Customer',
      rating: clampedRating,
      comment: sanitizeText(comment, 500),
      createdAt: new Date().toISOString(),
      verifiedPurchase: true,
    };

    const nextProducts = state.products.map((p) => {
      if (p.id !== productId) return p;
      const nextCount = p.reviewCount + 1;
      const nextRating = Number(((p.rating * p.reviewCount + clampedRating) / nextCount).toFixed(1));
      return {
        ...p,
        rating: nextRating,
        reviewCount: nextCount,
        reviews: [review, ...p.reviews],
      };
    });

    emit(withToast({ ...state, products: nextProducts }, 'Thank you. Your review is now live.', 'success'));
    return review;
  },

  // Wallet & Loyalty
  addWalletFund(amount: number): boolean {
    const cleanAmount = Math.round(amount);
    if (!Number.isFinite(cleanAmount) || cleanAmount < 100 || cleanAmount > 25000) {
      emit(withToast(state, 'Enter an amount between ₹100 and ₹25,000.', 'warning'));
      return false;
    }
    const bonus = cleanAmount >= 1000 ? Math.round(cleanAmount * 0.05) : 0;
    const nowIso = new Date().toISOString();
    let balance = state.walletBalance + cleanAmount;
    const txs = [...state.walletTransactions];

    txs.unshift({
      id: nextId('wtx'),
      type: 'credit',
      source: 'topup',
      title: 'Added funds to Wallet',
      description: 'Instant reload',
      amount: cleanAmount,
      balanceAfter: balance,
      referenceId: nextId('TOP'),
      createdAt: nowIso,
    });

    if (bonus > 0) {
      balance += bonus;
      txs.unshift({
        id: nextId('wtx'),
        type: 'credit',
        source: 'bonus',
        title: 'Fresh Club reload bonus',
        description: '5% extra on ₹1,000+ reload',
        amount: bonus,
        balanceAfter: balance,
        referenceId: nextId('BNS'),
        createdAt: nowIso,
      });
    }

    emit(
      withToast(
        { ...state, walletBalance: balance, walletTransactions: txs },
        bonus > 0
          ? `Added ₹${cleanAmount} plus ₹${bonus} bonus to your Wallet.`
          : `Added ₹${cleanAmount} to your Wallet.`,
        'success'
      )
    );
    return true;
  },

  convertLoyaltyToWallet(pointsToConvert: number): { ok: boolean; convertedInr: number; message: string } {
    const pts = Math.floor(pointsToConvert);
    if (pts < MIN_LOYALTY_CONVERT_POINTS) {
      const msg = `Convert at least ${MIN_LOYALTY_CONVERT_POINTS} loyalty points at a time.`;
      emit(withToast(state, msg, 'warning'));
      return { ok: false, convertedInr: 0, message: msg };
    }
    if (pts > state.loyaltyPoints) {
      const msg = 'Not enough loyalty points available.';
      emit(withToast(state, msg, 'warning'));
      return { ok: false, convertedInr: 0, message: msg };
    }

    const convertedInr = Math.floor(pts / LOYALTY_POINTS_PER_INR);
    const actualPtsUsed = convertedInr * LOYALTY_POINTS_PER_INR;
    const nowIso = new Date().toISOString();
    const ref = nextId('CNV');
    const walletBalance = state.walletBalance + convertedInr;

    emit(
      withToast(
        {
          ...state,
          loyaltyPoints: state.loyaltyPoints - actualPtsUsed,
          loyaltyHistory: [
            {
              id: nextId('lyl'),
              type: 'converted',
              title: `Converted to ₹${convertedInr} Wallet cash`,
              points: -actualPtsUsed,
              referenceId: ref,
              createdAt: nowIso,
            },
            ...state.loyaltyHistory,
          ],
          walletBalance,
          walletTransactions: [
            {
              id: nextId('wtx'),
              type: 'credit',
              source: 'loyalty_convert',
              title: 'Loyalty points converted',
              description: `${actualPtsUsed} points redeemed`,
              amount: convertedInr,
              balanceAfter: walletBalance,
              referenceId: ref,
              createdAt: nowIso,
            },
            ...state.walletTransactions,
          ],
        },
        `Converted ${actualPtsUsed} points into ₹${convertedInr} Wallet balance.`,
        'success'
      )
    );
    return { ok: true, convertedInr, message: `Added ₹${convertedInr} to Wallet.` };
  },

  // Chat, Support, Notifications, Search History
  sendChatMessage(threadId: string, text: string): void {
    const clean = sanitizeText(text, 500);
    if (!clean) return;
    const nowLabel = 'Just now';
    const chatThreads = state.chatThreads.map((thread) => {
      if (thread.id !== threadId) return thread;
      return {
        ...thread,
        lastMessageAt: new Date().toISOString(),
        messages: [
          ...thread.messages,
          {
            id: nextId('msg'),
            threadId,
            sender: 'user' as const,
            text: clean,
            sentAt: nowLabel,
            read: true,
          },
        ],
      };
    });
    emit({ ...state, chatThreads });
  },

  markThreadRead(threadId: string): void {
    const chatThreads = state.chatThreads.map((t) =>
      t.id === threadId
        ? { ...t, unreadCount: 0, messages: t.messages.map((m) => ({ ...m, read: true })) }
        : t
    );
    emit({ ...state, chatThreads });
  },

  createSupportTicket(input: {
    subject: string;
    category: 'delivery' | 'quality' | 'payment' | 'refund' | 'account' | 'other';
    priority: 'low' | 'medium' | 'high';
    description: string;
    orderId?: string;
  }): void {
    const nowIso = new Date().toISOString();
    const ticket = {
      id: nextId('tkt'),
      ticketNumber: `SUP-2026-${Math.floor(200 + Math.random() * 799)}`,
      subject: sanitizeText(input.subject, 120),
      category: input.category,
      priority: input.priority,
      status: 'open' as const,
      orderId: input.orderId,
      description: sanitizeText(input.description, 600),
      createdAt: nowIso,
      updatedAt: nowIso,
      replies: [],
    };
    emit(
      withToast(
        { ...state, supportTickets: [ticket, ...state.supportTickets] },
        `Ticket ${ticket.ticketNumber} submitted. Average reply time is 18 mins.`,
        'success'
      )
    );
  },

  markNotificationRead(notificationId: string): void {
    emit({
      ...state,
      notifications: state.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    });
  },

  markAllNotificationsRead(): void {
    emit({
      ...state,
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    });
  },

  addSearchHistory(query: string): void {
    const clean = sanitizeText(query, 60);
    if (!clean) return;
    const deduped = state.searchHistory.filter((item) => item.toLowerCase() !== clean.toLowerCase());
    emit({ ...state, searchHistory: [clean, ...deduped].slice(0, 8) });
  },

  clearSearchHistory(): void {
    emit({ ...state, searchHistory: [] });
  },

  // Selectors
  getCartBill(): CartBillSummary {
    return computeCartBill(state);
  },

  getProductQty(productId: string, variantId?: string): number {
    return state.cart
      .filter((i) => i.productId === productId && (!variantId || i.variantId === variantId))
      .reduce((sum, i) => sum + i.quantity, 0);
  },

  getUnreadNotificationsCount(): number {
    return state.notifications.filter((n) => !n.read).length;
  },

  getUnreadChatCount(): number {
    return state.chatThreads.reduce((sum, t) => sum + t.unreadCount, 0);
  },
};
