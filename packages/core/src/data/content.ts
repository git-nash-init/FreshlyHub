import type { BlogPost, Faq, LegalDoc } from '../types';

export const FAQS: Faq[] = [
  { id: 'f1', topic: 'Delivery', question: 'How fast is delivery?', answer: 'Most orders from a FreshlyHub hub arrive in 9 to 15 minutes. Orders from partner stores such as the fish counter take 15 to 25 minutes. The time shown before you pay is the time we plan to keep.' },
  { id: 'f2', topic: 'Delivery', question: 'Where do you deliver?', answer: 'We deliver across Zoo Road, Chandmari, Silpukhuri, Ganeshguri, Panbazar, Ulubari, Beltola, Khanapara, Kahilipara and Six Mile. Enter your pincode on the location screen to check your address.' },
  { id: 'f3', topic: 'Delivery', question: 'Is there a delivery fee?', answer: 'Delivery is free on orders above \u20b9199. Below that it is \u20b925. Orders under \u20b999 carry a \u20b920 small-cart fee. Every order has a \u20b94 handling fee.' },
  { id: 'f4', topic: 'Delivery', question: 'Can I schedule a delivery for later?', answer: 'Yes. At checkout choose "Schedule" and pick a one-hour slot for today or tomorrow.' },
  { id: 'f5', topic: 'Orders', question: 'How do I cancel an order?', answer: 'Open the order and tap "Cancel order". You can cancel free of charge until the rider leaves the store. After that, contact support and we will do what we can.' },
  { id: 'f6', topic: 'Orders', question: 'An item was missing or damaged. What now?', answer: 'Open the order, tap "Request a refund", choose the item and add a photo. Refunds for approved requests reach your wallet within an hour, or your bank in 3 to 5 working days.' },
  { id: 'f7', topic: 'Orders', question: 'What if an item is out of stock after I order?', answer: 'It depends on the preference you set at checkout: we either send the closest match, call you, or refund that item.' },
  { id: 'f8', topic: 'Payments', question: 'Which payment methods do you accept?', answer: 'UPI, credit and debit cards, net banking, your FreshlyHub wallet and cash on delivery.' },
  { id: 'f9', topic: 'Payments', question: 'How does the wallet work?', answer: 'Add money by UPI or card and pay in one tap. Refunds and referral rewards also land in the wallet. Wallet money does not expire.' },
  { id: 'f10', topic: 'Payments', question: 'How do points work?', answer: 'You earn 1 point for every \u20b910 spent. Every 100 points convert to \u20b910 of wallet money, with a minimum of 200 points per conversion.' },
  { id: 'f11', topic: 'Account', question: 'How do I change my phone number?', answer: 'Go to Account, then Edit profile. We will send an OTP to the new number to confirm it.' },
  { id: 'f12', topic: 'Account', question: 'How do I delete my account?', answer: 'Go to Account, then Settings, then Delete account. Your order history is erased after 30 days and any wallet balance is refunded to your bank.' },
];

const UPDATED = '2026-12-01';

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: 'terms', title: 'Terms of service', updatedAt: UPDATED,
    sections: [
      { heading: 'Who we are', body: 'FreshlyHub is a grocery delivery service operating in Guwahati, Assam. These terms apply when you use the FreshlyHub app or website to browse, order or receive products.' },
      { heading: 'Your account', body: 'You need a working Indian mobile number to place an order. You are responsible for activity on your account. Tell us at once if you think someone else has used it.' },
      { heading: 'Orders and prices', body: 'Prices include applicable taxes and are shown before you pay. Weights of fresh produce, fish and meat are approximate; where an item is more than 10% under the stated weight we refund the difference. An order is confirmed when the store accepts it.' },
      { heading: 'Delivery', body: 'Delivery times are estimates. Someone must be available at the address to receive the order and share the delivery code. If nobody is available after two attempts, perishable items cannot be refunded.' },
      { heading: 'Acceptable use', body: 'Do not use the service to resell goods commercially, to place orders you do not intend to accept, or to abuse delivery partners or staff. We may suspend accounts that do.' },
      { heading: 'Liability', body: 'We are responsible for delivering what you ordered in good condition. Our liability for any order is limited to the amount you paid for it.' },
      { heading: 'Changes', body: 'We may update these terms. We will tell you in the app at least seven days before a material change takes effect.' },
    ],
  },
  {
    slug: 'privacy', title: 'Privacy policy', updatedAt: UPDATED,
    sections: [
      { heading: 'What we collect', body: 'Your name, mobile number, delivery addresses, order history, and your device location while you set or confirm an address. If you contact support, we keep that conversation.' },
      { heading: 'Why we collect it', body: 'To deliver your orders, show accurate delivery times, prevent fraud, and tell you about your orders. With your permission, we also send offers.' },
      { heading: 'Who sees it', body: 'Delivery partners see your name, address and a masked phone number for the order they are delivering. Payment providers process your payment. We do not sell personal data.' },
      { heading: 'How long we keep it', body: 'Order records are kept for the period tax law requires. If you delete your account, the rest is erased within 30 days.' },
      { heading: 'Your choices', body: 'You can edit your profile and addresses, turn off promotional notifications, download your data and delete your account from Settings.' },
      { heading: 'Contact', body: 'Write to privacy@freshlyhub.example with any question about your data.' },
    ],
  },
  {
    slug: 'refunds', title: 'Refund policy', updatedAt: UPDATED,
    sections: [
      { heading: 'When you get a refund', body: 'If an item is missing, damaged, spoiled, or not what you ordered, report it from the order page within 24 hours of delivery with a photo.' },
      { heading: 'How long it takes', body: 'Approved refunds reach your FreshlyHub wallet within an hour. Refunds to a bank account or card take 3 to 5 working days.' },
      { heading: 'Cancelled orders', body: 'If you cancel before packing starts, or we cancel for any reason, you are refunded in full by the method you paid with.' },
    ],
  },
  {
    slug: 'returns', title: 'Return policy', updatedAt: UPDATED,
    sections: [
      { heading: 'Fresh items', body: 'Fruits, vegetables, fish, meat, dairy and bakery items cannot be returned once accepted, but you can report a quality problem for a refund.' },
      { heading: 'Packaged items', body: 'Unopened packaged items can be returned to the delivery partner at the door, or within 48 hours by raising a request from the order page.' },
    ],
  },
  {
    slug: 'cancellation', title: 'Cancellation policy', updatedAt: UPDATED,
    sections: [
      { heading: 'Cancelling yourself', body: 'You can cancel free of charge until the rider leaves the store with your order.' },
      { heading: 'After packing starts', body: 'Contact support. If the order has not left the store we will cancel it; for fresh items already cut or weighed, a cancellation fee of up to the item value may apply.' },
      { heading: 'When we cancel', body: 'Occasionally we cancel an order because of stock, weather or safety. You are always refunded in full.' },
    ],
  },
  {
    slug: 'about', title: 'About FreshlyHub', updatedAt: UPDATED,
    sections: [
      { heading: 'Fresh, from close by', body: 'FreshlyHub started with a simple complaint: by the time vegetables reach a city kitchen they have spent days in trucks. We buy from farms and fish landings around Guwahati each morning and deliver from small hubs inside the neighbourhoods we serve.' },
      { heading: 'How it works', body: 'Each hub stocks everyday groceries and receives fresh produce twice a day. Partner stores, like the Uzan Bazar fish counter, prepare specialist items to order. A delivery partner on a two-wheeler brings it to you in minutes.' },
      { heading: 'What we care about', body: 'Fair prices for growers, honest weights, delivery partners who are paid per order with no hidden penalties, and packaging we would be happy to receive ourselves.' },
    ],
  },
  {
    slug: 'credits', title: 'Image credits', updatedAt: UPDATED,
    sections: [
      { heading: 'Placeholder photography', body: 'Product and category photos in this build are freely licensed images from Wikimedia Commons, used as placeholders until FreshlyHub\u2019s own photography is added. Authors and licences are listed in docs/image-credits.md in the project.' },
    ],
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1', slug: 'what-makes-kaji-nemu-different', title: 'What makes kaji nemu different', excerpt: 'It is longer, juicier and far more fragrant than an ordinary lemon. Here is why Assam\u2019s lemon earned a GI tag.', image: 'fv-kaji-nemu', date: '2026-12-18', readMin: 3,
    body: [
      'Kaji nemu is the elongated lemon found on almost every Assamese lunch plate. A single wedge squeezed over dal and rice changes the whole meal.',
      'It received a Geographical Indication tag in 2019, which recognises that the variety, the soil and the way it is grown here produce something you cannot get elsewhere.',
      'Look for fruit that is heavy for its size with thin, smooth skin. Stored in the fridge, it keeps for a week to ten days.',
    ],
  },
  {
    id: 'blog-2', slug: 'how-we-keep-fish-fresh', title: 'From the river to your door: how we keep fish fresh', excerpt: 'The catch lands at Uzan Bazar before sunrise. This is what happens in the hours after.', image: 'fish-rohu', date: '2026-12-10', readMin: 4,
    body: [
      'Boats land their catch at the Uzan Bazar ghat between four and six in the morning. Our partner counter buys directly at the landing and puts the fish on ice within minutes.',
      'Nothing is cut in advance. When you order, the fish is scaled, cleaned and cut the way you asked, packed with ice in a sealed tray, and handed to a delivery partner.',
      'That is why fish orders take a few minutes longer than groceries. We think it is worth it.',
    ],
  },
  {
    id: 'blog-3', slug: 'a-short-guide-to-assam-tea', title: 'A short guide to Assam tea', excerpt: 'CTC or orthodox, first flush or second: what the words on the pack mean and which one to buy.', image: 'tea-ctc', date: '2026-11-28', readMin: 5,
    body: [
      'CTC stands for crush, tear, curl. The leaves are processed into small granules that brew quickly into a strong, dark liquor. It is the tea for milk and sugar.',
      'Orthodox tea is rolled whole leaf. It brews lighter and more aromatic, and is best without milk.',
      'Second flush, picked from May to June, is the prized harvest: malty, full and unmistakably Assam.',
    ],
  },
];

export const CANCEL_REASONS = ['Ordered by mistake', 'Want to change items', 'Delivery is taking too long', 'Found a better price', 'Other'];
export const REFUND_REASONS = ['Item was missing', 'Item was damaged', 'Item was spoiled or stale', 'Wrong item delivered', 'Quantity was less than ordered'];
export const DELIVERY_INSTRUCTIONS = ['Leave at the door', 'Do not ring the bell', 'Call before arriving', 'Hand to security'];
export const TIP_OPTIONS = [10, 20, 30, 50];
