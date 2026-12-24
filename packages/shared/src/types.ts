/**
 * FreshlyHub 2.0 Core Domain Types
 * Covers every feature audited from FreshlyHub v1.0 APK (com.ujudebug.freshly_hub)
 * plus the 10 mandatory UI states and multi-hub quick-commerce extensions.
 */

export type Locale = 'en' | 'hi' | 'bn';
export type Currency = 'INR' | 'USD';
export type ThemeMode = 'light' | 'dark';

export type UiStateMode =
  | 'default'
  | 'empty'
  | 'loading'
  | 'error'
  | 'offline'
  | 'slow'
  | 'no-results'
  | 'permission-denied'
  | 'session-expired'
  | 'validation-error'
  | 'success';

export type HubType = 'master' | 'node' | 'partner';
export type ProductType = 'physical' | 'digital';
export type AddressLabel = 'home' | 'office' | 'others';
export type PaymentMethod = 'upi' | 'razorpay' | 'card' | 'wallet' | 'cod' | 'offline';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packaging'
  | 'out_for_delivery'
  | 'delivered'
  | 'canceled'
  | 'returned'
  | 'failed';

export type LegalDocSlug =
  | 'terms-of-service'
  | 'privacy-policy'
  | 'refund-policy'
  | 'return-policy'
  | 'cancellation-policy'
  | 'about-freshlyhub';

export type SortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'discount_desc'
  | 'newest';

export type TicketPriority = 'low' | 'medium' | 'high';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type NotificationKind = 'order' | 'offer' | 'wallet' | 'restock' | 'system';

export interface SubCategory {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  itemCount: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
  imageUrl: string;
  fallbackColor: string;
  fallbackLabel: string;
  subCategories: SubCategory[];
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  origin: string;
  tagline: string;
  fallbackColor: string;
  isLocalAssam: boolean;
}

export interface HubStore {
  id: string;
  slug: string;
  name: string;
  hubType: HubType;
  area: string;
  city: string;
  pincode: string;
  addressLine: string;
  lat: number;
  lng: number;
  etaMins: number;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  minOrder: number;
  openHours: string;
  isOpen: boolean;
  phone: string;
  specialties: string[];
  fallbackColor: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  mrp: number;
  stock: number;
  sku: string;
  unitWeight: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
  attachments?: string[];
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  productType: ProductType;
  categoryId: string;
  subCategoryId: string;
  brandId: string;
  hubId: string;
  unitLabel: string;
  price: number;
  mrp: number;
  discountPct: number;
  taxPct: number;
  moq: number;
  maxQty: number;
  stock: number;
  restockable: boolean;
  freshnessTag: string;
  origin: string;
  shelfLife: string;
  storageNote: string;
  isVeg: boolean;
  isFlashDeal: boolean;
  isDealOfDay: boolean;
  isClearance: boolean;
  isMostDemanded: boolean;
  isNewArrival: boolean;
  isBestSelling: boolean;
  rating: number;
  reviewCount: number;
  soldCount: number;
  imageUrl: string;
  gallery: string[];
  fallbackColor: string;
  fallbackLabel: string;
  variants: ProductVariant[];
  specs: ProductSpec[];
  faqs: ProductFaq[];
  reviews: ProductReview[];
  tags: string[];
  digitalFileInfo?: {
    format: string;
    pages: number;
    fileSizeMb: number;
    downloadNote: string;
  };
}

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  hubId: string;
  quantity: number;
  addedAt: string;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'flat' | 'percent' | 'free_delivery';
  value: number;
  minOrder: number;
  maxDiscount: number;
  expiryDate: string;
  applicableCategoryIds?: string[];
  firstOrderOnly?: boolean;
  memberOnly?: boolean;
}

export interface Address {
  id: string;
  label: AddressLabel;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
}

export interface DeliverySlot {
  id: string;
  label: string;
  window: string;
  etaBadge: string;
  fee: number;
  isExpress: boolean;
  available: boolean;
}

export interface OrderMilestone {
  status: OrderStatus;
  label: string;
  description: string;
  timestamp: string;
  completed: boolean;
  active: boolean;
}

export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  vehicleNumber: string;
  rating: number;
  completedDeliveries: number;
  etaMins: number;
  currentArea: string;
}

export interface OrderItemSnapshot {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  hubId: string;
  hubName: string;
  quantity: number;
  unitPrice: number;
  mrp: number;
  imageUrl: string;
  fallbackColor: string;
  fallbackLabel: string;
  productType: ProductType;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  placedAt: string;
  updatedAt: string;
  hubId: string;
  hubName: string;
  items: OrderItemSnapshot[];
  address: Address;
  deliverySlot: DeliverySlot;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending' | 'refunded' | 'failed';
  subtotal: number;
  mrpSavings: number;
  couponCode: string | null;
  couponDiscount: number;
  deliveryFee: number;
  handlingFee: number;
  walletApplied: number;
  totalAmount: number;
  codChangeFor: number | null;
  deliveryInstructions: string;
  cancellationReason?: string;
  otpPin: string;
  milestones: OrderMilestone[];
  deliveryPartner?: DeliveryPartner;
  invoiceUrl?: string;
}

export interface RefundRequest {
  id: string;
  orderId: string;
  productId: string;
  reason: string;
  details: string;
  amount: number;
  status: 'requested' | 'under_review' | 'approved' | 'rejected' | 'refunded';
  createdAt: string;
  attachments: string[];
}

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  source: 'topup' | 'bonus' | 'order_payment' | 'refund' | 'loyalty_convert' | 'referral';
  title: string;
  description: string;
  amount: number;
  balanceAfter: number;
  referenceId: string;
  createdAt: string;
}

export interface LoyaltyEntry {
  id: string;
  type: 'earned' | 'converted' | 'bonus' | 'expired';
  title: string;
  points: number;
  referenceId: string;
  createdAt: string;
}

export interface ReferralStats {
  referralCode: string;
  shareUrl: string;
  totalInvited: number;
  completedOrders: number;
  pendingRewards: number;
  totalEarnedInr: number;
  bonusPerInviteInr: number;
  friendDiscountInr: number;
  recentInvites: Array<{
    name: string;
    status: 'joined' | 'first_order_done' | 'invited';
    rewardInr: number;
    date: string;
  }>;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  sender: 'user' | 'peer' | 'system';
  text: string;
  sentAt: string;
  read: boolean;
}

export interface ChatThread {
  id: string;
  peerType: 'vendor' | 'rider';
  peerName: string;
  peerSubtitle: string;
  orderId?: string;
  unreadCount: number;
  online: boolean;
  lastMessageAt: string;
  messages: ChatMessage[];
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  category: 'delivery' | 'quality' | 'payment' | 'refund' | 'account' | 'other';
  priority: TicketPriority;
  status: TicketStatus;
  orderId?: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  replies: Array<{
    id: string;
    sender: 'user' | 'support';
    message: string;
    createdAt: string;
  }>;
}

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  targetRoute?: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readMinutes: number;
  author: string;
  publishedAt: string;
  imageUrl: string;
  fallbackColor: string;
  bodyParagraphs: string[];
}

export interface LegalDoc {
  slug: LegalDocSlug;
  title: string;
  effectiveDate: string;
  summary: string;
  sections: Array<{
    heading: string;
    body: string[];
  }>;
}

export interface ServiceablePincode {
  pincode: string;
  city: string;
  area: string;
  hubId: string;
  etaMins: number;
  serviceable: boolean;
  note: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  memberTier: 'standard' | 'fresh_club';
  joinedAt: string;
  isGuest: boolean;
  isAuthenticated: boolean;
  preferences: string[];
  marketingOptIn: boolean;
}

export interface DraftSnapshot {
  savedAt: string;
  route: string;
  couponCode: string | null;
  deliveryInstructions: string;
  formValues: Record<string, string>;
  note: string;
}

export interface CartBillSummary {
  itemCount: number;
  uniqueItemCount: number;
  mrpTotal: number;
  subtotal: number;
  mrpSavings: number;
  couponCode: string | null;
  couponDiscount: number;
  couponError: string | null;
  deliveryFee: number;
  handlingFee: number;
  freeDeliveryThreshold: number;
  amountToFreeDelivery: number;
  hasFreeDelivery: boolean;
  walletAvailable: number;
  walletApplied: number;
  totalBeforeWallet: number;
  grandTotal: number;
  totalSavings: number;
  loyaltyPointsToEarn: number;
  groupedByHub: Array<{
    hub: HubStore;
    items: Array<{
      item: CartItem;
      product: Product;
      variant: ProductVariant;
      lineTotal: number;
      lineMrpTotal: number;
    }>;
    hubSubtotal: number;
  }>;
}

export interface SessionCookieAdapter {
  /**
   * Production contract for server-issued HttpOnly cookie sessions.
   * Never store raw JWTs, refresh tokens, or API keys in localStorage or AsyncStorage.
   */
  verifySession: () => Promise<{ authenticated: boolean; user: UserProfile | null }>;
  signOut: () => Promise<void>;
}

export interface UiStateMeta {
  id: Exclude<UiStateMode, 'default'>;
  order: number;
  label: string;
  title: string;
  message: string;
  primaryActionLabel: string;
  secondaryActionLabel?: string;
  tone: 'neutral' | 'info' | 'warning' | 'danger' | 'success';
  iconName: string;
  guidanceNote: string;
}

export interface SearchFilterState {
  query: string;
  categoryId: string | null;
  subCategoryId: string | null;
  brandId: string | null;
  hubId: string | null;
  vegOnly: boolean;
  inStockOnly: boolean;
  dealsOnly: boolean;
  minRating: number;
  maxPrice: number | null;
  sortBy: SortOption;
}

export interface ProductUploadValidation {
  valid: boolean;
  error?: string;
  acceptedFiles: Array<{ name: string; size: number; type: string }>;
  rejectedFiles: Array<{ name: string; reason: string }>;
}

export interface FreshlyStoreState {
  onboardingCompleted: boolean;
  selectedPreferences: string[];
  locale: Locale;
  currency: Currency;
  theme: ThemeMode;
  uiStateOverride: UiStateMode;
  liteMode: boolean;
  activePincode: string;
  activeHubId: string;
  addresses: Address[];
  selectedAddressId: string;
  user: UserProfile;
  sessionExpiredDraft: DraftSnapshot | null;
  products: Product[];
  cart: CartItem[];
  appliedCouponCode: string | null;
  selectedDeliverySlotId: string;
  deliveryInstructions: string;
  selectedPaymentMethod: PaymentMethod;
  useWalletBalance: boolean;
  codChangeFor: number | null;
  wishlistIds: string[];
  compareIds: string[];
  restockRequestIds: string[];
  orders: Order[];
  refundRequests: RefundRequest[];
  walletBalance: number;
  walletTransactions: WalletTransaction[];
  loyaltyPoints: number;
  loyaltyHistory: LoyaltyEntry[];
  referralStats: ReferralStats;
  chatThreads: ChatThread[];
  supportTickets: SupportTicket[];
  notifications: NotificationItem[];
  searchHistory: string[];
  lastToast: { id: string; message: string; tone: 'success' | 'info' | 'warning' | 'error' } | null;
}
