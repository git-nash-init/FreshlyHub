/** FreshlyHub 2.0 domain types, shared by customer, rider, web and admin. */

export type ID = string;
export type Language = 'en' | 'hi' | 'bn';
export type ThemePreference = 'system' | 'light' | 'dark';
/** Lets every screen be previewed in its failure states without a backend. */
export type NetworkMode = 'online' | 'slow' | 'offline' | 'error';

// ---------- Catalogue ----------

export interface Subcategory {
  id: ID;
  name: string;
}

export interface Category {
  id: ID;
  slug: string;
  name: string;
  /** Short name for the home category strip. */
  shortName: string;
  /** Phosphor icon name, e.g. "Carrot". */
  icon: string;
  /** Image key in @freshlyhub/assets. */
  image: string;
  blurb: string;
  subcategories: Subcategory[];
}

export interface Brand {
  id: ID;
  name: string;
  origin: string;
  isLocal: boolean;
}

export interface Store {
  id: ID;
  name: string;
  kind: 'hub' | 'partner';
  area: string;
  address: string;
  etaMin: number;
  distanceKm: number;
  rating: number;
  ratingCount: number;
  isOpen: boolean;
  opensAt: string;
  closesAt: string;
  image: string;
  speciality: string;
  categoryIds: ID[];
  lat: number;
  lng: number;
}

export interface ProductVariant {
  id: ID;
  label: string;
  price: number;
  mrp: number;
  inStock: boolean;
}

export type ProductTag = 'bestseller' | 'new' | 'local' | 'organic' | 'deal';

export interface Product {
  id: ID;
  name: string;
  categoryId: ID;
  subcategoryId: ID;
  brandId: ID;
  storeId: ID;
  /** Image key in @freshlyhub/assets. */
  image: string;
  variants: ProductVariant[];
  rating: number;
  ratingCount: number;
  tags: ProductTag[];
  description: string;
  highlights: { label: string; value: string }[];
  diet: 'veg' | 'nonveg' | 'none';
  maxQty: number;
  /** Units sold, used for "bestseller" ordering in mock data. */
  popularity: number;
  createdAt: string;
}

export interface Banner {
  id: ID;
  title: string;
  subtitle: string;
  cta: string;
  image: string;
  /** In-app link, e.g. "/category/fruits-vegetables" or "/deals". */
  href: string;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'flat' | 'percent' | 'free_delivery';
  value: number;
  maxDiscount?: number;
  minOrder: number;
  expiresAt: string;
  firstOrderOnly?: boolean;
}

export interface Review {
  id: ID;
  productId: ID;
  author: string;
  rating: number;
  comment: string;
  date: string;
  photos?: string[];
  storeReply?: string;
}

// ---------- Customer ----------

export interface User {
  id: ID;
  name: string;
  phone: string;
  email?: string;
  avatarColor: string;
  referralCode: string;
  joinedAt: string;
}

export type AddressLabel = 'home' | 'work' | 'other';

export interface Address {
  id: ID;
  label: AddressLabel;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  area: string;
  city: string;
  pincode: string;
  lat: number;
  lng: number;
  isDefault: boolean;
}

export interface ServiceArea {
  pincode: string;
  area: string;
  etaMin: number;
  storeId: ID;
}

export interface CartLine {
  productId: ID;
  variantId: ID;
  qty: number;
}

export type SubstitutionPreference = 'best_match' | 'call_me' | 'refund';

export interface Bill {
  itemCount: number;
  itemTotal: number;
  mrpTotal: number;
  productSavings: number;
  couponDiscount: number;
  deliveryFee: number;
  deliveryFeeWaived: boolean;
  handlingFee: number;
  smallCartFee: number;
  tip: number;
  walletUsed: number;
  total: number;
  totalSavings: number;
  /** Rupees still needed to unlock free delivery (0 when unlocked). */
  freeDeliveryGap: number;
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod';

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export interface OrderItem {
  productId: ID;
  variantId: ID;
  name: string;
  variantLabel: string;
  image: string;
  qty: number;
  price: number;
  mrp: number;
}

export interface DeliverySlot {
  type: 'instant' | 'scheduled';
  label: string;
  /** ISO start of the slot for scheduled orders. */
  startsAt?: string;
}

export interface RefundRequest {
  id: ID;
  reason: string;
  note: string;
  photos: string[];
  amount: number;
  status: 'requested' | 'approved' | 'rejected' | 'refunded';
  requestedAt: string;
  resolutionNote?: string;
}

export interface Order {
  id: ID;
  number: string;
  customerId: ID;
  customerName: string;
  customerPhone: string;
  placedAt: string;
  status: OrderStatus;
  items: OrderItem[];
  bill: Bill;
  address: Address;
  payment: { method: PaymentMethod; status: 'paid' | 'pending' | 'refunded' | 'failed'; reference?: string };
  slot: DeliverySlot;
  storeId: ID;
  riderId?: ID;
  deliveryOtp: string;
  timeline: { status: OrderStatus; at: string }[];
  etaMin: number;
  instructions: string[];
  note?: string;
  substitution: SubstitutionPreference;
  couponCode?: string;
  rating?: { delivery: number; items: number; comment?: string };
  cancelReason?: string;
  refund?: RefundRequest;
  deliveredAt?: string;
}

export interface WalletTxn {
  id: ID;
  type: 'credit' | 'debit';
  amount: number;
  title: string;
  note: string;
  at: string;
}

export interface PointsTxn {
  id: ID;
  type: 'earned' | 'converted';
  points: number;
  title: string;
  at: string;
}

export type NotificationKind = 'order' | 'offer' | 'wallet' | 'system';

export interface AppNotification {
  id: ID;
  kind: NotificationKind;
  title: string;
  body: string;
  at: string;
  read: boolean;
  href?: string;
}

export interface ChatMessage {
  id: ID;
  from: 'me' | 'them';
  text: string;
  at: string;
  image?: string;
}

export interface ChatThread {
  id: ID;
  with: 'support' | 'store' | 'rider' | 'customer';
  title: string;
  subtitle: string;
  unread: number;
  messages: ChatMessage[];
  orderId?: ID;
}

export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TicketCategory = 'order_issue' | 'payment' | 'app_problem' | 'partner_request' | 'feedback' | 'other';

export interface SupportTicket {
  id: ID;
  number: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdAt: string;
  customerName?: string;
  messages: ChatMessage[];
}

export interface Faq {
  id: ID;
  topic: string;
  question: string;
  answer: string;
}

export interface LegalDoc {
  slug: 'terms' | 'privacy' | 'refunds' | 'returns' | 'cancellation' | 'about' | 'credits';
  title: string;
  updatedAt: string;
  sections: { heading: string; body: string }[];
}

export interface BlogPost {
  id: ID;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  date: string;
  readMin: number;
  body: string[];
}

// ---------- Delivery partner ----------

export type KycStatus = 'not_started' | 'in_review' | 'approved' | 'rejected';
export type VehicleType = 'bicycle' | 'scooter' | 'motorbike' | 'e_bike';

export interface Rider {
  id: ID;
  name: string;
  phone: string;
  avatarColor: string;
  vehicle: VehicleType;
  vehicleNumber: string;
  rating: number;
  deliveries: number;
  joinedAt: string;
  kycStatus: KycStatus;
  isOnline: boolean;
  zone: string;
  storeId: ID;
  cashInHand: number;
  /** Position on the stylised map, 0..1 on each axis. */
  position: { x: number; y: number };
}

export type RiderJobStage =
  | 'offered'
  | 'accepted'
  | 'at_store'
  | 'picked_up'
  | 'at_customer'
  | 'delivered'
  | 'declined'
  | 'missed';

/** A place on the real map. */
export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface RiderJob {
  id: ID;
  orderId: ID;
  orderNumber: string;
  stage: RiderJobStage;
  storeName: string;
  storeAddress: string;
  customerName: string;
  customerPhone: string;
  dropAddress: string;
  dropArea: string;
  /** Where the store is on the map. Missing on jobs saved before directions were added. */
  storeLocation?: GeoPoint;
  /** The pin the customer set for their address. Missing on jobs saved before directions were added. */
  dropLocation?: GeoPoint;
  distanceKm: number;
  etaMin: number;
  payout: number;
  tip: number;
  itemCount: number;
  items: { name: string; variantLabel: string; qty: number }[];
  paymentMethod: PaymentMethod;
  cashToCollect: number;
  deliveryOtp: string;
  instructions: string[];
  offeredAt: string;
  completedAt?: string;
}

export interface EarningDay {
  date: string;
  deliveries: number;
  baseFare: number;
  incentives: number;
  tips: number;
  onlineMinutes: number;
}

export interface Payout {
  id: ID;
  amount: number;
  status: 'processing' | 'paid' | 'failed';
  requestedAt: string;
  paidAt?: string;
  reference?: string;
  riderId?: ID;
  riderName?: string;
}

export interface KycDocument {
  id: 'aadhaar' | 'pan' | 'licence' | 'rc' | 'photo';
  title: string;
  hint: string;
  status: 'missing' | 'uploaded' | 'verified' | 'rejected';
  uri?: string;
}

// ---------- Admin ----------

export type AdminRole = 'owner' | 'manager' | 'catalogue' | 'support' | 'finance';

export interface StaffMember {
  id: ID;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  lastSeen: string;
}

export interface Customer {
  id: ID;
  name: string;
  phone: string;
  email?: string;
  area: string;
  orders: number;
  spend: number;
  walletBalance: number;
  joinedAt: string;
  lastOrderAt?: string;
  status: 'active' | 'blocked';
}

export interface InventoryRow {
  productId: ID;
  variantId: ID;
  storeId: ID;
  stock: number;
  reorderLevel: number;
}

export interface PushCampaign {
  id: ID;
  title: string;
  body: string;
  audience: 'all' | 'new_users' | 'lapsed' | 'area';
  status: 'draft' | 'scheduled' | 'sent';
  scheduledAt?: string;
  sentTo?: number;
  opened?: number;
}

export interface BusinessSettings {
  deliveryFee: number;
  freeDeliveryAbove: number;
  handlingFee: number;
  smallCartBelow: number;
  smallCartFee: number;
  minOrderValue: number;
  pointsPerRupee: number;
  rupeesPerHundredPoints: number;
  referralReward: number;
  maintenanceMode: boolean;
  minAppVersion: string;
  paymentMethods: Record<PaymentMethod, boolean>;
  supportPhone: string;
  supportEmail: string;
}

export interface DailyStat {
  date: string;
  orders: number;
  revenue: number;
  newCustomers: number;
  avgDeliveryMin: number;
}
