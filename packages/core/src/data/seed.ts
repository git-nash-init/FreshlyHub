import type {
  Address, AppNotification, ChatThread, Customer, DailyStat, EarningDay, InventoryRow, KycDocument, Order, OrderStatus,
  PaymentMethod, Payout, PointsTxn, PushCampaign, Rider, RiderJob, StaffMember, SupportTicket, User, WalletTxn,
} from '../types';
import { computeBill } from '../utils/pricing';
import { ORDER_FLOW } from '../utils/format';
import { PRODUCTS, STORES, getProduct, getStore } from './catalog';

/**
 * "Now" for seed data: the minute the app loads. Seeded orders, earnings and messages are placed
 * relative to it, so the demo history looks recent on whatever day the app is opened.
 */
export const SEED_NOW = new Date(Math.floor(Date.now() / 60000) * 60000);
const ago = (minutes: number) => new Date(SEED_NOW.getTime() - minutes * 60000).toISOString();
const DAY = 1440;

export const DEMO_USER: User = {
  id: 'cust-1001',
  name: 'Ananya Baruah',
  phone: '9864012345',
  email: 'ananya@example.com',
  avatarColor: '#0C8346',
  referralCode: 'ANANYA75',
  joinedAt: ago(96 * DAY),
};

export const SEED_ADDRESSES: Address[] = [
  { id: 'addr-home', label: 'home', name: 'Ananya Baruah', phone: '9864012345', line1: 'Flat 3B, Nilachal Apartments', line2: 'Bylane 4, RG Baruah Road', landmark: 'Opposite Zoo Tiniali petrol pump', area: 'Zoo Road', city: 'Guwahati', pincode: '781024', lat: 26.1741, lng: 91.7812, isDefault: true },
  { id: 'addr-work', label: 'work', name: 'Ananya Baruah', phone: '9864012345', line1: '4th floor, Brahmaputra Towers', line2: 'GS Road', landmark: 'Next to Ganeshguri flyover', area: 'Ganeshguri', city: 'Guwahati', pincode: '781006', lat: 26.1491, lng: 91.7853, isDefault: false },
];

export const SEED_RIDERS: Rider[] = [
  { id: 'rider-201', name: 'Dipankar Kalita', phone: '9707011223', avatarColor: '#1C5A8E', vehicle: 'scooter', vehicleNumber: 'AS 01 FQ 4821', rating: 4.9, deliveries: 2314, joinedAt: ago(410 * DAY), kycStatus: 'approved', isOnline: true, zone: 'Zoo Road', storeId: 'hub-zoo-road', cashInHand: 1240, position: { x: 0.58, y: 0.36 } },
  { id: 'rider-202', name: 'Rahul Deka', phone: '9707033445', avatarColor: '#A8620F', vehicle: 'motorbike', vehicleNumber: 'AS 01 GK 1190', rating: 4.7, deliveries: 1422, joinedAt: ago(260 * DAY), kycStatus: 'approved', isOnline: true, zone: 'Beltola', storeId: 'hub-beltola', cashInHand: 560, position: { x: 0.66, y: 0.72 } },
  { id: 'rider-203', name: 'Mridul Hazarika', phone: '9707055667', avatarColor: '#7A3E9D', vehicle: 'e_bike', vehicleNumber: 'AS 01 EV 0077', rating: 4.8, deliveries: 876, joinedAt: ago(150 * DAY), kycStatus: 'approved', isOnline: false, zone: 'Ganeshguri', storeId: 'hub-zoo-road', cashInHand: 0, position: { x: 0.52, y: 0.55 } },
  { id: 'rider-204', name: 'Bikash Boro', phone: '9707077889', avatarColor: '#C13515', vehicle: 'bicycle', vehicleNumber: 'Not applicable', rating: 4.6, deliveries: 312, joinedAt: ago(48 * DAY), kycStatus: 'approved', isOnline: true, zone: 'Panbazar', storeId: 'hub-zoo-road', cashInHand: 310, position: { x: 0.3, y: 0.22 } },
  { id: 'rider-205', name: 'Pranjal Saikia', phone: '9707099001', avatarColor: '#0C8346', vehicle: 'scooter', vehicleNumber: 'AS 01 HB 5530', rating: 0, deliveries: 0, joinedAt: ago(2 * DAY), kycStatus: 'in_review', isOnline: false, zone: 'Six Mile', storeId: 'hub-beltola', cashInHand: 0, position: { x: 0.8, y: 0.6 } },
  { id: 'rider-206', name: 'Jintu Das', phone: '9707012121', avatarColor: '#1F2421', vehicle: 'motorbike', vehicleNumber: 'AS 01 DM 7742', rating: 0, deliveries: 0, joinedAt: ago(1 * DAY), kycStatus: 'in_review', isOnline: false, zone: 'Khanapara', storeId: 'hub-beltola', cashInHand: 0, position: { x: 0.85, y: 0.8 } },
];

/** The rider the delivery partner app signs in as. */
export const DEMO_RIDER = SEED_RIDERS[0];

type ItemSpec = [productId: string, qty: number, variantIndex?: number];

interface SeedOrderSpec {
  n: number;
  number: string;
  status: OrderStatus;
  minutesAgo: number;
  items: ItemSpec[];
  payment: PaymentMethod;
  customer?: { id: string; name: string; phone: string };
  address?: Address;
  riderId?: string;
  tip?: number;
  cancelReason?: string;
  rated?: boolean;
  refund?: Order['refund'];
}

function buildOrder(spec: SeedOrderSpec): Order {
  const lines = spec.items.map(([productId, qty, vi = 0]) => ({ productId, variantId: getProduct(productId)!.variants[vi].id, qty }));
  const bill = computeBill({ lines, tip: spec.tip ?? 0 });
  const first = getProduct(spec.items[0][0])!;
  const store = getStore(first.storeId) ?? STORES[0];
  const reached = spec.status === 'cancelled' || spec.status === 'refunded' ? 1 : ORDER_FLOW.indexOf(spec.status);
  const stepMinutes = [0, 1, 3, 7, 13];
  const timeline = ORDER_FLOW.slice(0, reached + 1).map((status, i) => ({ status, at: ago(spec.minutesAgo - stepMinutes[i]) }));
  if (spec.status === 'cancelled') timeline.push({ status: 'cancelled', at: ago(spec.minutesAgo - 2) });
  const delivered = spec.status === 'delivered' || spec.status === 'refunded';
  if (spec.status === 'refunded') {
    ORDER_FLOW.slice(2).forEach((status, i) => timeline.push({ status, at: ago(spec.minutesAgo - stepMinutes[i + 2]) }));
    timeline.push({ status: 'refunded', at: ago(spec.minutesAgo - DAY) });
  }
  const customer = spec.customer ?? { id: DEMO_USER.id, name: DEMO_USER.name, phone: DEMO_USER.phone };
  return {
    id: `order-${spec.n}`,
    number: spec.number,
    customerId: customer.id,
    customerName: customer.name,
    customerPhone: customer.phone,
    placedAt: ago(spec.minutesAgo),
    status: spec.status,
    items: lines.map((line) => {
      const product = getProduct(line.productId)!;
      const variant = product.variants.find((v) => v.id === line.variantId)!;
      return { productId: product.id, variantId: variant.id, name: product.name, variantLabel: variant.label, image: product.image, qty: line.qty, price: variant.price, mrp: variant.mrp };
    }),
    bill,
    address: spec.address ?? SEED_ADDRESSES[0],
    payment: {
      method: spec.payment,
      status: spec.status === 'refunded' ? 'refunded' : spec.payment === 'cod' && !delivered ? 'pending' : spec.status === 'cancelled' && spec.payment !== 'cod' ? 'refunded' : 'paid',
      reference: spec.payment === 'cod' ? undefined : `TXN${480000 + spec.n * 137}`,
    },
    slot: { type: 'instant', label: 'Instant delivery' },
    storeId: store.id,
    riderId: spec.riderId ?? (reached >= 3 ? 'rider-201' : undefined),
    deliveryOtp: String(1000 + ((spec.n * 7919) % 9000)),
    timeline,
    etaMin: store.etaMin,
    instructions: spec.n % 2 === 0 ? ['Leave at the door'] : [],
    substitution: 'best_match',
    rating: spec.rated ? { delivery: 5, items: 4, comment: 'Quick and well packed.' } : undefined,
    cancelReason: spec.cancelReason,
    refund: spec.refund,
    deliveredAt: delivered ? ago(spec.minutesAgo - 13) : undefined,
  };
}

const C = (id: string, name: string, phone: string) => ({ id, name, phone });
const addr = (id: string, name: string, phone: string, line1: string, area: string, pincode: string): Address => ({ id, label: 'home', name, phone, line1, area, city: 'Guwahati', pincode, lat: 26.16, lng: 91.78, isDefault: true });

/** Orders across all customers. The customer app filters by DEMO_USER.id. */
export const SEED_ORDERS: Order[] = [
  buildOrder({ n: 1042, number: 'FH-481042', status: 'out_for_delivery', minutesAgo: 9, payment: 'upi', tip: 20, items: [['fv-tomato', 2], ['fv-coriander', 1], ['fish-rohu', 1], ['fv-kaji-nemu', 1], ['dairy-curd', 1]] }),
  buildOrder({ n: 1038, number: 'FH-481038', status: 'delivered', minutesAgo: 2 * DAY + 190, payment: 'upi', rated: true, items: [['dairy-milk', 2, 1], ['egg-white', 1, 1], ['bakery-brown-bread', 1], ['fv-banana', 1], ['tea-ctc', 1]] }),
  buildOrder({ n: 1031, number: 'FH-481031', status: 'delivered', minutesAgo: 6 * DAY + 60, payment: 'cod', items: [['rice-joha', 1], ['dal-masoor', 1, 1], ['oil-mustard', 1], ['spice-turmeric', 1], ['fv-onion', 1], ['fv-potato', 1]] }),
  buildOrder({ n: 1024, number: 'FH-481024', status: 'cancelled', minutesAgo: 9 * DAY, payment: 'card', cancelReason: 'Ordered by mistake', items: [['meat-chicken-curry', 1], ['fv-ginger', 1], ['fv-garlic', 1]] }),
  buildOrder({
    n: 1019, number: 'FH-481019', status: 'refunded', minutesAgo: 13 * DAY, payment: 'upi', items: [['fish-prawns', 1], ['fv-lai-xaak', 2], ['as-bhut-jolokia', 1]],
    refund: { id: 'ref-1', reason: 'Item was damaged', note: 'The pickle jar lid was cracked.', photos: [], amount: 160, status: 'refunded', requestedAt: ago(13 * DAY - 60), resolutionNote: 'Refunded \u20b9160 to your wallet.' },
  }),
  buildOrder({ n: 1011, number: 'FH-481011', status: 'delivered', minutesAgo: 19 * DAY, payment: 'wallet', rated: true, items: [['as-til-pitha', 2], ['as-narikol-laru', 1], ['tea-orthodox', 1]] }),

  buildOrder({ n: 1043, number: 'FH-481043', status: 'placed', minutesAgo: 1, payment: 'cod', customer: C('cust-1002', 'Rupam Das', '9864022334'), address: addr('a2', 'Rupam Das', '9864022334', 'House 12, Lachit Nagar', 'Ulubari', '781007'), items: [['fv-potato', 1, 1], ['fv-onion', 1], ['egg-white', 1]] }),
  buildOrder({ n: 1044, number: 'FH-481044', status: 'packing', minutesAgo: 4, payment: 'upi', customer: C('cust-1003', 'Priyanka Sarma', '9864033445'), address: addr('a3', 'Priyanka Sarma', '9864033445', 'B-204, Subham Greens', 'Beltola', '781028'), items: [['dairy-paneer', 2], ['fv-spinach', 2], ['dairy-butter', 1], ['atta-wheat', 1, 1]] }),
  buildOrder({ n: 1045, number: 'FH-481045', status: 'confirmed', minutesAgo: 2, payment: 'card', customer: C('cust-1004', 'Kaushik Gogoi', '9864044556'), address: addr('a4', 'Kaushik Gogoi', '9864044556', '22 Nabin Nagar', 'Zoo Road', '781024'), items: [['meat-mutton-curry', 1], ['fv-onion', 1, 1], ['spice-red-chilli', 1]] }),
  buildOrder({ n: 1041, number: 'FH-481041', status: 'out_for_delivery', minutesAgo: 12, payment: 'cod', riderId: 'rider-202', customer: C('cust-1005', 'Mitali Kakati', '9864055667'), address: addr('a5', 'Mitali Kakati', '9864055667', 'Flat 5A, Royal Enclave', 'Six Mile', '781036'), items: [['snack-chips', 3], ['drink-orange-juice', 1], ['snack-chocolate', 2]] }),
  buildOrder({ n: 1040, number: 'FH-481040', status: 'delivered', minutesAgo: 55, payment: 'upi', riderId: 'rider-204', customer: C('cust-1006', 'Dhruba Nath', '9864066778'), address: addr('a6', 'Dhruba Nath', '9864066778', '8 Jaswanta Road', 'Panbazar', '781001'), items: [['fish-catla', 1, 1], ['oil-mustard', 1], ['fv-green-chilli', 1]] }),
  buildOrder({ n: 1039, number: 'FH-481039', status: 'delivered', minutesAgo: 140, payment: 'cod', riderId: 'rider-201', customer: C('cust-1007', 'Juri Hazarika', '9864077889'), address: addr('a7', 'Juri Hazarika', '9864077889', '3 Anil Nagar', 'Chandmari', '781005'), items: [['home-detergent', 1], ['home-dishwash', 1], ['care-soap', 1], ['home-floor-cleaner', 1]] }),
  buildOrder({ n: 1037, number: 'FH-481037', status: 'cancelled', minutesAgo: 200, payment: 'upi', cancelReason: 'Delivery was taking too long', customer: C('cust-1008', 'Bhaskar Pathak', '9864088990'), address: addr('a8', 'Bhaskar Pathak', '9864088990', '17 Hengrabari Road', 'Ganeshguri', '781006'), items: [['fv-apple', 1], ['fv-orange', 1]] }),
  buildOrder({
    n: 1036, number: 'FH-481036', status: 'delivered', minutesAgo: 1 * DAY + 30, payment: 'card', riderId: 'rider-203', customer: C('cust-1003', 'Priyanka Sarma', '9864033445'), address: addr('a3', 'Priyanka Sarma', '9864033445', 'B-204, Subham Greens', 'Beltola', '781028'), items: [['egg-brown', 2], ['dairy-milk', 1, 1], ['bakery-white-bread', 1]],
    refund: { id: 'ref-2', reason: 'Item was missing', note: 'One pack of eggs was not in the bag.', photos: [], amount: 72, status: 'requested', requestedAt: ago(1 * DAY) },
  }),
];

const SEED_ORDER_IDS = new Set(SEED_ORDERS.map((order) => order.id));
/**
 * True for the sample orders that ship with the app. The demo order simulation leaves these in the
 * status they were written with; it only moves orders placed by the person using the app.
 */
export const isSeedOrder = (orderId: string) => SEED_ORDER_IDS.has(orderId);

export const SEED_WALLET_TXNS: WalletTxn[] = [
  { id: 'w-5', type: 'debit', amount: 386, title: 'Paid for order FH-481011', note: 'Wallet payment', at: ago(19 * DAY) },
  { id: 'w-4', type: 'credit', amount: 160, title: 'Refund for order FH-481019', note: 'Damaged item', at: ago(12 * DAY) },
  { id: 'w-3', type: 'credit', amount: 500, title: 'Money added', note: 'UPI', at: ago(21 * DAY) },
  { id: 'w-2', type: 'credit', amount: 75, title: 'Referral reward', note: 'Rupam joined with your code', at: ago(30 * DAY) },
  { id: 'w-1', type: 'credit', amount: 40, title: 'Points converted', note: '400 points', at: ago(45 * DAY) },
];
export const SEED_WALLET_BALANCE = 389;

export const SEED_POINTS_TXNS: PointsTxn[] = [
  { id: 'pt-4', type: 'earned', points: 42, title: 'Order FH-481038', at: ago(2 * DAY + 180) },
  { id: 'pt-3', type: 'earned', points: 61, title: 'Order FH-481031', at: ago(6 * DAY + 50) },
  { id: 'pt-2', type: 'converted', points: 400, title: 'Converted to \u20b940', at: ago(45 * DAY) },
  { id: 'pt-1', type: 'earned', points: 38, title: 'Order FH-481011', at: ago(19 * DAY) },
];
export const SEED_POINTS_BALANCE = 264;

export const SEED_NOTIFICATIONS: AppNotification[] = [
  { id: 'n-1', kind: 'order', title: 'Dipankar is on the way', body: 'Order FH-481042 left the Zoo Road hub. Arriving in about 6 minutes.', at: ago(3), read: false, href: '/order/order-1042/track' },
  { id: 'n-2', kind: 'offer', title: '15% off fruits and vegetables', body: 'Use FRESH15 on orders above \u20b9249. Valid till 31 Jan.', at: ago(5 * 60), read: false, href: '/offers' },
  { id: 'n-3', kind: 'order', title: 'Order delivered', body: 'FH-481038 was delivered. Rate your order to earn 10 points.', at: ago(2 * DAY + 170), read: true, href: '/order/order-1038' },
  { id: 'n-4', kind: 'wallet', title: '\u20b9160 added to your wallet', body: 'Refund for the damaged item in FH-481019.', at: ago(12 * DAY), read: true, href: '/wallet' },
  { id: 'n-5', kind: 'system', title: 'Now delivering till 11:30 pm', body: 'The Zoo Road hub stays open later through the Bihu season.', at: ago(14 * DAY), read: true },
];

export const SEED_CHATS: ChatThread[] = [
  {
    id: 'chat-support', with: 'support', title: 'FreshlyHub support', subtitle: 'Usually replies in 2 minutes', unread: 1,
    messages: [
      { id: 'm1', from: 'me', text: 'Hi, one item in my last order was damaged.', at: ago(13 * DAY - 50) },
      { id: 'm2', from: 'them', text: 'Sorry about that, Ananya. Could you share a photo from the order page under "Report a problem"?', at: ago(13 * DAY - 48) },
      { id: 'm3', from: 'me', text: 'Done, sent the photo.', at: ago(13 * DAY - 40) },
      { id: 'm4', from: 'them', text: 'Thanks. We have refunded \u20b9160 to your wallet. Is there anything else we can help with?', at: ago(12 * DAY) },
    ],
  },
  {
    id: 'chat-rider', with: 'rider', title: 'Dipankar Kalita', subtitle: 'Delivery partner, order FH-481042', unread: 0, orderId: 'order-1042',
    messages: [
      { id: 'm1', from: 'them', text: 'Hello, I have picked up your order and am on the way.', at: ago(4) },
      { id: 'm2', from: 'me', text: 'Great. Please call when you reach the gate.', at: ago(3) },
    ],
  },
  {
    id: 'chat-store', with: 'store', title: 'Uzan Bazar Fish Counter', subtitle: 'Partner store', unread: 0,
    messages: [
      { id: 'm1', from: 'me', text: 'Can the rohu be cut into smaller pieces for curry?', at: ago(6 * DAY) },
      { id: 'm2', from: 'them', text: 'Yes, add "small curry cut" in the order note and we will do it.', at: ago(6 * DAY - 5) },
    ],
  },
];

export const SEED_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-1', number: 'TKT-2291', subject: 'Charged twice for one order', category: 'payment', priority: 'high', status: 'in_progress', createdAt: ago(1 * DAY + 120), customerName: 'Ananya Baruah',
    messages: [
      { id: 'm1', from: 'me', text: 'My UPI app shows two debits of \u20b9412 for order FH-481038.', at: ago(1 * DAY + 120) },
      { id: 'm2', from: 'them', text: 'We can see the duplicate. The extra \u20b9412 will be reversed to your bank in 3 to 5 working days.', at: ago(1 * DAY + 60) },
    ],
  },
  {
    id: 'tkt-2', number: 'TKT-2207', subject: 'Add delivery to Maligaon', category: 'feedback', priority: 'low', status: 'resolved', createdAt: ago(20 * DAY), customerName: 'Ananya Baruah',
    messages: [
      { id: 'm1', from: 'me', text: 'My parents live in Maligaon. When will you deliver there?', at: ago(20 * DAY) },
      { id: 'm2', from: 'them', text: 'Maligaon is planned for early 2027. We have added you to the notify list.', at: ago(19 * DAY) },
    ],
  },
];

// ---------- Delivery partner ----------

const jobFromOrder = (order: Order, stage: RiderJob['stage'], payout: number, distanceKm: number): RiderJob => {
  const store = getStore(order.storeId) ?? STORES[0];
  return {
    id: `job-${order.id}`,
    orderId: order.id,
    orderNumber: order.number,
    stage,
    storeName: store.name,
    storeAddress: store.address,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    dropAddress: [order.address.line1, order.address.line2, order.address.landmark].filter(Boolean).join(', '),
    dropArea: order.address.area,
    storeLocation: { lat: store.lat, lng: store.lng },
    dropLocation: { lat: order.address.lat, lng: order.address.lng },
    distanceKm,
    etaMin: Math.round(distanceKm * 4 + 3),
    payout,
    tip: order.bill.tip,
    itemCount: order.bill.itemCount,
    items: order.items.map((i) => ({ name: i.name, variantLabel: i.variantLabel, qty: i.qty })),
    paymentMethod: order.payment.method,
    cashToCollect: order.payment.method === 'cod' ? order.bill.total : 0,
    deliveryOtp: order.deliveryOtp,
    instructions: order.instructions,
    offeredAt: order.placedAt,
    completedAt: stage === 'delivered' ? order.deliveredAt : undefined,
  };
};

const orderByNumber = (number: string) => SEED_ORDERS.find((o) => o.number === number)!;

/** Requests the rider app offers one after another while the rider is online. */
export const SEED_JOB_QUEUE: RiderJob[] = [
  jobFromOrder(orderByNumber('FH-481043'), 'offered', 38, 2.1),
  jobFromOrder(orderByNumber('FH-481045'), 'offered', 32, 1.4),
  jobFromOrder(orderByNumber('FH-481044'), 'offered', 46, 3.2),
];

export const SEED_JOB_HISTORY: RiderJob[] = [
  jobFromOrder(orderByNumber('FH-481039'), 'delivered', 41, 2.4),
  jobFromOrder(orderByNumber('FH-481040'), 'delivered', 52, 3.8),
  jobFromOrder(orderByNumber('FH-481038'), 'delivered', 30, 1.2),
  jobFromOrder(orderByNumber('FH-481031'), 'delivered', 30, 1.2),
  { ...jobFromOrder(orderByNumber('FH-481037'), 'declined', 36, 2.6) },
];

export const SEED_EARNINGS: EarningDay[] = Array.from({ length: 14 }, (_, i) => {
  const deliveries = [14, 17, 12, 19, 21, 9, 16, 18, 15, 20, 22, 11, 13, i === 13 ? 6 : 17][i];
  return {
    date: new Date(SEED_NOW.getTime() - (13 - i) * 86400000).toISOString().slice(0, 10),
    deliveries,
    baseFare: deliveries * 34,
    incentives: deliveries >= 18 ? 150 : deliveries >= 15 ? 80 : 0,
    tips: deliveries * 6 + (i % 3) * 10,
    onlineMinutes: deliveries * 26 + 40,
  };
});

export const SEED_PAYOUTS: Payout[] = [
  { id: 'pay-4', amount: 4820, status: 'processing', requestedAt: ago(1 * DAY), riderId: 'rider-201', riderName: 'Dipankar Kalita' },
  { id: 'pay-3', amount: 5140, status: 'paid', requestedAt: ago(8 * DAY), paidAt: ago(7 * DAY), reference: 'NEFT88213044', riderId: 'rider-201', riderName: 'Dipankar Kalita' },
  { id: 'pay-2', amount: 4390, status: 'paid', requestedAt: ago(15 * DAY), paidAt: ago(14 * DAY), reference: 'NEFT88107731', riderId: 'rider-201', riderName: 'Dipankar Kalita' },
  { id: 'pay-1', amount: 3980, status: 'paid', requestedAt: ago(22 * DAY), paidAt: ago(21 * DAY), reference: 'NEFT87990218', riderId: 'rider-202', riderName: 'Rahul Deka' },
  { id: 'pay-5', amount: 2260, status: 'processing', requestedAt: ago(2 * DAY), riderId: 'rider-204', riderName: 'Bikash Boro' },
];

export const KYC_DOCUMENTS: KycDocument[] = [
  { id: 'photo', title: 'Your photo', hint: 'A clear selfie in good light, without a helmet or mask', status: 'missing' },
  { id: 'aadhaar', title: 'Aadhaar card', hint: 'Front and back in one photo', status: 'missing' },
  { id: 'pan', title: 'PAN card', hint: 'Needed for payouts above \u20b950,000 a year', status: 'missing' },
  { id: 'licence', title: 'Driving licence', hint: 'Not needed if you deliver by bicycle', status: 'missing' },
  { id: 'rc', title: 'Vehicle registration (RC)', hint: 'The vehicle you will deliver on', status: 'missing' },
];

// ---------- Admin ----------

export const SEED_CUSTOMERS: Customer[] = [
  { id: 'cust-1001', name: 'Ananya Baruah', phone: '9864012345', email: 'ananya@example.com', area: 'Zoo Road', orders: 23, spend: 11840, walletBalance: 389, joinedAt: ago(96 * DAY), lastOrderAt: ago(9), status: 'active' },
  { id: 'cust-1002', name: 'Rupam Das', phone: '9864022334', area: 'Ulubari', orders: 4, spend: 1620, walletBalance: 0, joinedAt: ago(30 * DAY), lastOrderAt: ago(1), status: 'active' },
  { id: 'cust-1003', name: 'Priyanka Sarma', phone: '9864033445', email: 'priyanka@example.com', area: 'Beltola', orders: 41, spend: 26310, walletBalance: 120, joinedAt: ago(210 * DAY), lastOrderAt: ago(4), status: 'active' },
  { id: 'cust-1004', name: 'Kaushik Gogoi', phone: '9864044556', area: 'Zoo Road', orders: 12, spend: 8940, walletBalance: 0, joinedAt: ago(75 * DAY), lastOrderAt: ago(2), status: 'active' },
  { id: 'cust-1005', name: 'Mitali Kakati', phone: '9864055667', area: 'Six Mile', orders: 9, spend: 3275, walletBalance: 50, joinedAt: ago(54 * DAY), lastOrderAt: ago(12), status: 'active' },
  { id: 'cust-1006', name: 'Dhruba Nath', phone: '9864066778', area: 'Panbazar', orders: 17, spend: 12480, walletBalance: 0, joinedAt: ago(130 * DAY), lastOrderAt: ago(55), status: 'active' },
  { id: 'cust-1007', name: 'Juri Hazarika', phone: '9864077889', email: 'juri@example.com', area: 'Chandmari', orders: 6, spend: 2890, walletBalance: 0, joinedAt: ago(41 * DAY), lastOrderAt: ago(140), status: 'active' },
  { id: 'cust-1008', name: 'Bhaskar Pathak', phone: '9864088990', area: 'Ganeshguri', orders: 2, spend: 410, walletBalance: 0, joinedAt: ago(12 * DAY), lastOrderAt: ago(200), status: 'active' },
  { id: 'cust-1009', name: 'Nilakshi Bora', phone: '9864099001', area: 'Khanapara', orders: 31, spend: 19750, walletBalance: 310, joinedAt: ago(180 * DAY), lastOrderAt: ago(3 * DAY), status: 'active' },
  { id: 'cust-1010', name: 'Hirak Jyoti Kalita', phone: '9864010102', area: 'Kahilipara', orders: 1, spend: 215, walletBalance: 0, joinedAt: ago(60 * DAY), lastOrderAt: ago(58 * DAY), status: 'blocked' },
];

export const SEED_STAFF: StaffMember[] = [
  { id: 'staff-1', name: 'Store owner', email: 'owner@freshlyhub.example', role: 'owner', active: true, lastSeen: ago(2) },
  { id: 'staff-2', name: 'Trishna Bordoloi', email: 'trishna@freshlyhub.example', role: 'manager', active: true, lastSeen: ago(14) },
  { id: 'staff-3', name: 'Abhijit Medhi', email: 'abhijit@freshlyhub.example', role: 'catalogue', active: true, lastSeen: ago(90) },
  { id: 'staff-4', name: 'Pallabi Dutta', email: 'pallabi@freshlyhub.example', role: 'support', active: true, lastSeen: ago(6) },
  { id: 'staff-5', name: 'Samiran Roy', email: 'samiran@freshlyhub.example', role: 'finance', active: false, lastSeen: ago(9 * DAY) },
];

export const SEED_DAILY_STATS: DailyStat[] = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(SEED_NOW.getTime() - (29 - i) * 86400000);
  const weekend = d.getDay() === 0 || d.getDay() === 6;
  const trend = 310 + i * 6;
  const wobble = [12, -18, 25, 4, -9, 31, -22, 8, 16, -5][i % 10];
  const orders = Math.round((trend + wobble) * (weekend ? 1.22 : 1) * (i === 29 ? 0.42 : 1));
  return {
    date: d.toISOString().slice(0, 10),
    orders,
    revenue: orders * (386 + (i % 7) * 9),
    newCustomers: Math.round(orders * 0.11) + (i % 4),
    avgDeliveryMin: Math.round((11.8 - i * 0.05 + (weekend ? 1.4 : 0)) * 10) / 10,
  };
});

export const SEED_INVENTORY: InventoryRow[] = PRODUCTS.flatMap((product, pi) =>
  product.variants.map((variant, vi) => {
    const base = (pi * 37 + vi * 11) % 140;
    return {
      productId: product.id,
      variantId: variant.id,
      storeId: product.storeId,
      stock: variant.inStock ? (base < 9 ? base : base + 6) : 0,
      reorderLevel: 12,
    };
  }),
);

export const SEED_CAMPAIGNS: PushCampaign[] = [
  { id: 'camp-3', title: 'Magh Bihu is near', body: 'Til pitha and narikol laru, made this morning. \u20b950 off with BIHU50.', audience: 'all', status: 'scheduled', scheduledAt: new Date(SEED_NOW.getTime() + 2 * 86400000).toISOString() },
  { id: 'camp-2', title: 'Your first order is \u20b9100 off', body: 'Use NAMASKAR at checkout. Delivery in minutes.', audience: 'new_users', status: 'sent', sentTo: 1840, opened: 612 },
  { id: 'camp-1', title: 'We miss you', body: 'Fresh vegetables are 15% off this week with FRESH15.', audience: 'lapsed', status: 'sent', sentTo: 920, opened: 201 },
];
