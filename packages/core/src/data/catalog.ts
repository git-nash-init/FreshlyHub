import type { Banner, Brand, Category, Coupon, Product, ProductTag, ProductVariant, Review, ServiceArea, Store } from '../types';

/**
 * Seed catalogue. Names are generic or house-brand on purpose so placeholder
 * photos match honestly. Replace this file (and packages/assets/products) with
 * the live store's data when it is available.
 */

export const CATEGORIES: Category[] = [
  {
    id: 'fruits-vegetables', slug: 'fruits-vegetables', name: 'Fruits & Vegetables', shortName: 'Fresh', icon: 'Carrot', image: 'cat-fruits-vegetables',
    blurb: 'Picked this morning from farms around Kamrup',
    subcategories: [
      { id: 'vegetables', name: 'Fresh vegetables' },
      { id: 'leafy', name: 'Leafy greens & herbs' },
      { id: 'fruits', name: 'Fresh fruits' },
    ],
  },
  {
    id: 'fish-seafood', slug: 'fish-seafood', name: 'Fish & Seafood', shortName: 'Fish', icon: 'Fish', image: 'cat-fish-seafood',
    blurb: 'Cleaned and cut to order',
    subcategories: [
      { id: 'river-fish', name: 'River fish' },
      { id: 'sea-fish', name: 'Sea fish & prawns' },
    ],
  },
  {
    id: 'meat-eggs', slug: 'meat-eggs', name: 'Meat & Eggs', shortName: 'Meat', icon: 'Egg', image: 'cat-meat-eggs',
    blurb: 'Chilled, never frozen',
    subcategories: [
      { id: 'chicken', name: 'Chicken' },
      { id: 'mutton', name: 'Mutton' },
      { id: 'eggs', name: 'Eggs' },
    ],
  },
  {
    id: 'dairy-bakery', slug: 'dairy-bakery', name: 'Dairy & Bakery', shortName: 'Dairy', icon: 'Cheese', image: 'cat-dairy-bakery',
    blurb: 'Milk, curd, paneer and fresh bread',
    subcategories: [
      { id: 'milk-curd', name: 'Milk & curd' },
      { id: 'paneer-butter', name: 'Paneer, butter & ghee' },
      { id: 'breads', name: 'Breads & buns' },
    ],
  },
  {
    id: 'rice-atta-dal', slug: 'rice-atta-dal', name: 'Rice, Atta & Dal', shortName: 'Staples', icon: 'Grains', image: 'cat-rice-atta-dal',
    blurb: 'Everyday staples, weighed fresh',
    subcategories: [
      { id: 'rice', name: 'Rice' },
      { id: 'atta', name: 'Atta & flours' },
      { id: 'dal', name: 'Dal & pulses' },
    ],
  },
  {
    id: 'oil-masala', slug: 'oil-masala', name: 'Oil & Masala', shortName: 'Masala', icon: 'Pepper', image: 'cat-oil-masala',
    blurb: 'Kachi ghani oils and whole spices',
    subcategories: [
      { id: 'oils', name: 'Oils' },
      { id: 'spices', name: 'Spices' },
      { id: 'salt-sugar', name: 'Salt & sugar' },
    ],
  },
  {
    id: 'snacks-drinks', slug: 'snacks-drinks', name: 'Snacks & Drinks', shortName: 'Snacks', icon: 'Cookie', image: 'cat-snacks-drinks',
    blurb: 'For chai time and movie nights',
    subcategories: [
      { id: 'chips-namkeen', name: 'Chips & namkeen' },
      { id: 'biscuits', name: 'Biscuits & chocolate' },
      { id: 'drinks', name: 'Juices & drinks' },
    ],
  },
  {
    id: 'tea-coffee', slug: 'tea-coffee', name: 'Tea & Coffee', shortName: 'Tea', icon: 'Coffee', image: 'cat-tea-coffee',
    blurb: 'Straight from Assam estates',
    subcategories: [
      { id: 'tea', name: 'Assam tea' },
      { id: 'coffee', name: 'Coffee' },
    ],
  },
  {
    id: 'assam-specials', slug: 'assam-specials', name: 'Assam Specials', shortName: 'Local', icon: 'Leaf', image: 'cat-assam-specials',
    blurb: 'Pitha, pickles and pantry favourites from home',
    subcategories: [
      { id: 'pickles', name: 'Pickles & preserves' },
      { id: 'traditional', name: 'Traditional foods' },
    ],
  },
  {
    id: 'home-care', slug: 'home-care', name: 'Home & Personal Care', shortName: 'Home', icon: 'SprayBottle', image: 'cat-home-care',
    blurb: 'Cleaning and daily care essentials',
    subcategories: [
      { id: 'cleaning', name: 'Cleaning' },
      { id: 'personal-care', name: 'Personal care' },
    ],
  },
];

export const BRANDS: Brand[] = [
  { id: 'freshly-farm', name: 'Freshly Farm', origin: 'Kamrup, Assam', isLocal: true },
  { id: 'freshly-catch', name: 'Freshly Catch', origin: 'Uzan Bazar, Guwahati', isLocal: true },
  { id: 'freshly-butchery', name: 'Freshly Butchery', origin: 'Guwahati, Assam', isLocal: true },
  { id: 'freshly-dairy', name: 'Freshly Dairy', origin: 'Sonapur, Assam', isLocal: true },
  { id: 'freshly-pantry', name: 'Freshly Pantry', origin: 'Guwahati, Assam', isLocal: true },
  { id: 'luit-tea', name: 'Luit Tea Co.', origin: 'Jorhat, Assam', isLocal: true },
  { id: 'nilachal', name: 'Nilachal Spices', origin: 'Guwahati, Assam', isLocal: true },
  { id: 'dhansiri', name: 'Dhansiri Foods', origin: 'Golaghat, Assam', isLocal: true },
  { id: 'crunchwell', name: 'Crunchwell', origin: 'India', isLocal: false },
  { id: 'home-leaf', name: 'Home Leaf', origin: 'India', isLocal: false },
];

export const STORES: Store[] = [
  {
    id: 'hub-zoo-road', name: 'FreshlyHub Zoo Road', kind: 'hub', area: 'Zoo Road', address: 'RG Baruah Road, near Zoo Tiniali, Guwahati 781024',
    etaMin: 9, distanceKm: 1.2, rating: 4.8, ratingCount: 2140, isOpen: true, opensAt: '06:00', closesAt: '23:30', image: 'store-hub',
    speciality: 'Full range, fastest in the east of the city',
    categoryIds: ['fruits-vegetables', 'dairy-bakery', 'rice-atta-dal', 'oil-masala', 'snacks-drinks', 'tea-coffee', 'assam-specials', 'home-care', 'meat-eggs'],
    lat: 26.1745, lng: 91.7802,
  },
  {
    id: 'hub-beltola', name: 'FreshlyHub Beltola', kind: 'hub', area: 'Beltola', address: 'Beltola Tiniali, Guwahati 781028',
    etaMin: 12, distanceKm: 3.4, rating: 4.7, ratingCount: 1632, isOpen: true, opensAt: '06:00', closesAt: '23:00', image: 'store-market',
    speciality: 'Next to the Beltola farmers market',
    categoryIds: ['fruits-vegetables', 'dairy-bakery', 'rice-atta-dal', 'oil-masala', 'snacks-drinks', 'assam-specials', 'home-care'],
    lat: 26.1276, lng: 91.7996,
  },
  {
    id: 'uzan-fish', name: 'Uzan Bazar Fish Counter', kind: 'partner', area: 'Uzan Bazar', address: 'Uzan Bazar ghat, MG Road, Guwahati 781001',
    etaMin: 18, distanceKm: 4.1, rating: 4.6, ratingCount: 896, isOpen: true, opensAt: '05:30', closesAt: '20:00', image: 'store-fish',
    speciality: 'Morning river catch, cleaned to order',
    categoryIds: ['fish-seafood'],
    lat: 26.1912, lng: 91.7539,
  },
  {
    id: 'ganeshguri-meat', name: 'Ganeshguri Fresh Meats', kind: 'partner', area: 'Ganeshguri', address: 'GS Road, Ganeshguri, Guwahati 781006',
    etaMin: 15, distanceKm: 2.6, rating: 4.5, ratingCount: 611, isOpen: true, opensAt: '07:00', closesAt: '21:30', image: 'store-meat',
    speciality: 'Halal cuts, chilled delivery',
    categoryIds: ['meat-eggs'],
    lat: 26.1487, lng: 91.7859,
  },
  {
    id: 'panbazar-bakery', name: 'Panbazar Bake House', kind: 'partner', area: 'Panbazar', address: 'HB Road, Panbazar, Guwahati 781001',
    etaMin: 20, distanceKm: 4.8, rating: 4.7, ratingCount: 428, isOpen: false, opensAt: '08:00', closesAt: '20:00', image: 'store-bakery',
    speciality: 'Bread baked twice a day',
    categoryIds: ['dairy-bakery'],
    lat: 26.1868, lng: 91.7458,
  },
];

export const SERVICE_AREAS: ServiceArea[] = [
  { pincode: '781024', area: 'Zoo Road', etaMin: 9, storeId: 'hub-zoo-road' },
  { pincode: '781005', area: 'Chandmari', etaMin: 11, storeId: 'hub-zoo-road' },
  { pincode: '781003', area: 'Silpukhuri', etaMin: 13, storeId: 'hub-zoo-road' },
  { pincode: '781006', area: 'Ganeshguri', etaMin: 10, storeId: 'hub-zoo-road' },
  { pincode: '781001', area: 'Panbazar', etaMin: 16, storeId: 'hub-zoo-road' },
  { pincode: '781007', area: 'Ulubari', etaMin: 14, storeId: 'hub-zoo-road' },
  { pincode: '781028', area: 'Beltola', etaMin: 9, storeId: 'hub-beltola' },
  { pincode: '781022', area: 'Khanapara', etaMin: 12, storeId: 'hub-beltola' },
  { pincode: '781019', area: 'Kahilipara', etaMin: 13, storeId: 'hub-beltola' },
  { pincode: '781036', area: 'Six Mile', etaMin: 11, storeId: 'hub-beltola' },
];

const STORE_FOR_CATEGORY: Record<string, string> = {
  'fish-seafood': 'uzan-fish',
  'meat-eggs': 'ganeshguri-meat',
};

type V = [label: string, price: number, mrp: number, inStock?: boolean];

interface Extra {
  tags?: ProductTag[];
  diet?: Product['diet'];
  desc?: string;
  highlights?: [string, string][];
  store?: string;
}

let seq = 0;
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return Math.abs(h);
}

function p(id: string, name: string, categoryId: string, subcategoryId: string, brandId: string, variants: V[], extra: Extra = {}): Product {
  seq += 1;
  const h = hash(id);
  const vs: ProductVariant[] = variants.map(([label, price, mrp, inStock], i) => ({ id: `${id}-v${i + 1}`, label, price, mrp, inStock: inStock ?? true }));
  const tags = new Set<ProductTag>(extra.tags ?? []);
  if (vs[0].mrp > 0 && (vs[0].mrp - vs[0].price) / vs[0].mrp >= 0.18) tags.add('deal');
  const isFood = categoryId !== 'home-care';
  const diet: Product['diet'] = extra.diet ?? (!isFood ? 'none' : categoryId === 'fish-seafood' || categoryId === 'meat-eggs' ? 'nonveg' : 'veg');
  const brand = BRANDS.find((b) => b.id === brandId);
  return {
    id,
    name,
    categoryId,
    subcategoryId,
    brandId,
    storeId: extra.store ?? STORE_FOR_CATEGORY[categoryId] ?? (h % 3 === 0 ? 'hub-beltola' : 'hub-zoo-road'),
    image: id,
    variants: vs,
    rating: Math.round((4.1 + (h % 9) / 10) * 10) / 10,
    ratingCount: 40 + (h % 1900),
    tags: [...tags],
    description:
      extra.desc ??
      `${name} from ${brand?.name ?? 'FreshlyHub'}. Checked for quality at the hub before it is packed for you.`,
    highlights: (extra.highlights ?? [
      ['Source', brand?.origin ?? 'Assam'],
      ['Storage', isFood ? 'Keep in a cool, dry place' : 'Store away from direct sunlight'],
    ]).map(([label, value]) => ({ label, value })),
    diet,
    maxQty: 6,
    popularity: h % 1000,
    createdAt: new Date(Date.UTC(2026, 11, 24) - (seq * 36 + (h % 30)) * 3600_000).toISOString(),
  };
}

const FV = 'fruits-vegetables';
const FARM = 'freshly-farm';

export const PRODUCTS: Product[] = [
  // Fruits & vegetables
  p('fv-tomato', 'Tomato, local', FV, 'vegetables', FARM, [['500 g', 24, 30], ['1 kg', 45, 58]], { tags: ['bestseller', 'local'], desc: 'Firm, vine-ripened desi tomatoes from Barpeta. Tangy enough for masor tenga, sweet enough for salad.', highlights: [['Source', 'Barpeta, Assam'], ['Shelf life', '4 to 5 days'], ['Storage', 'Room temperature, away from sunlight']] }),
  p('fv-potato', 'Potato', FV, 'vegetables', FARM, [['1 kg', 32, 40], ['2 kg', 62, 80]], { tags: ['bestseller'] }),
  p('fv-onion', 'Onion', FV, 'vegetables', FARM, [['1 kg', 38, 48], ['2 kg', 74, 96]], { tags: ['bestseller'] }),
  p('fv-carrot', 'Carrot', FV, 'vegetables', FARM, [['500 g', 32, 40]]),
  p('fv-cauliflower', 'Cauliflower', FV, 'vegetables', FARM, [['1 pc (approx. 600 g)', 35, 45]]),
  p('fv-brinjal', 'Brinjal, long', FV, 'vegetables', FARM, [['500 g', 28, 35]], { tags: ['local'] }),
  p('fv-okra', 'Lady finger', FV, 'vegetables', FARM, [['500 g', 30, 38]]),
  p('fv-cucumber', 'Cucumber', FV, 'vegetables', FARM, [['500 g', 25, 30]]),
  p('fv-green-chilli', 'Green chilli', FV, 'vegetables', FARM, [['100 g', 12, 15]]),
  p('fv-ginger', 'Ginger', FV, 'vegetables', FARM, [['100 g', 18, 22], ['250 g', 42, 55]], { tags: ['local'] }),
  p('fv-garlic', 'Garlic', FV, 'vegetables', FARM, [['100 g', 22, 28], ['250 g', 52, 70]]),
  p('fv-coriander', 'Coriander leaves', FV, 'leafy', FARM, [['1 bunch (100 g)', 15, 20]], { tags: ['bestseller'] }),
  p('fv-spinach', 'Spinach (paleng xaak)', FV, 'leafy', FARM, [['1 bunch (250 g)', 20, 25]], { tags: ['local'] }),
  p('fv-lai-xaak', 'Lai xaak (mustard greens)', FV, 'leafy', FARM, [['1 bunch (250 g)', 25, 30]], { tags: ['local', 'organic'], desc: 'Broad-leaf mustard greens, a winter staple in Assamese kitchens. Grown without chemical sprays near Hajo.' }),
  p('fv-kaji-nemu', 'Kaji nemu (Assam lemon)', FV, 'fruits', FARM, [['4 pcs', 30, 40], ['8 pcs', 56, 80]], { tags: ['local', 'bestseller'], desc: 'The long, fragrant GI-tagged lemon of Assam. One wedge is enough for a plate of dal and rice.', highlights: [['Source', 'Nalbari, Assam'], ['Tag', 'GI-tagged variety'], ['Shelf life', '7 to 10 days refrigerated']] }),
  p('fv-banana', 'Malbhog banana', FV, 'fruits', FARM, [['6 pcs', 48, 60], ['12 pcs', 92, 120]], { tags: ['local', 'bestseller'] }),
  p('fv-apple', 'Apple, red', FV, 'fruits', FARM, [['4 pcs (approx. 600 g)', 120, 150]]),
  p('fv-orange', 'Orange', FV, 'fruits', FARM, [['1 kg', 90, 110]], { tags: ['new'] }),
  p('fv-papaya', 'Papaya, ripe', FV, 'fruits', FARM, [['1 pc (approx. 1 kg)', 60, 75]]),
  p('fv-pineapple', 'Pineapple', FV, 'fruits', FARM, [['1 pc', 55, 70]], { tags: ['local'] }),

  // Fish & seafood
  p('fish-rohu', 'Rohu, curry cut', 'fish-seafood', 'river-fish', 'freshly-catch', [['500 g', 190, 220], ['1 kg', 370, 440]], { tags: ['bestseller', 'local'], desc: 'Brahmaputra rohu, scaled, cleaned and cut into curry pieces this morning. Packed on ice.', highlights: [['Source', 'Brahmaputra, landed at Uzan Bazar'], ['Cut', 'Curry cut with bone'], ['Storage', 'Cook within 24 hours or freeze']] }),
  p('fish-catla', 'Catla, curry cut', 'fish-seafood', 'river-fish', 'freshly-catch', [['500 g', 210, 240], ['1 kg', 410, 480]], { tags: ['local'] }),
  p('fish-pabda', 'Pabda, whole cleaned', 'fish-seafood', 'river-fish', 'freshly-catch', [['250 g', 220, 260]], { tags: ['local'] }),
  p('fish-hilsa', 'Hilsa (ilish), steaks', 'fish-seafood', 'river-fish', 'freshly-catch', [['500 g', 750, 850]], { tags: ['new'] }),
  p('fish-prawns', 'Prawns, medium, deveined', 'fish-seafood', 'sea-fish', 'freshly-catch', [['250 g', 260, 300]], { tags: ['bestseller'] }),
  p('fish-pomfret', 'Pomfret, whole cleaned', 'fish-seafood', 'sea-fish', 'freshly-catch', [['2 pcs (approx. 400 g)', 380, 440, false]]),

  // Meat & eggs
  p('meat-chicken-curry', 'Chicken, curry cut', 'meat-eggs', 'chicken', 'freshly-butchery', [['500 g', 150, 175], ['1 kg', 290, 350]], { tags: ['bestseller'], desc: 'Skinless chicken cut into curry pieces with bone. Chilled from cutting to your door, never frozen.' }),
  p('meat-chicken-breast', 'Chicken breast, boneless', 'meat-eggs', 'chicken', 'freshly-butchery', [['450 g', 210, 240]]),
  p('meat-chicken-drumstick', 'Chicken drumsticks', 'meat-eggs', 'chicken', 'freshly-butchery', [['6 pcs (approx. 600 g)', 230, 270]]),
  p('meat-mutton-curry', 'Mutton, curry cut', 'meat-eggs', 'mutton', 'freshly-butchery', [['500 g', 480, 540]], { tags: ['local'] }),
  p('egg-white', 'Eggs, white', 'meat-eggs', 'eggs', 'freshly-farm', [['6 pcs', 48, 54], ['12 pcs', 92, 108]], { tags: ['bestseller'] }),
  p('egg-brown', 'Eggs, country brown', 'meat-eggs', 'eggs', 'freshly-farm', [['6 pcs', 72, 84]], { tags: ['local'] }),
  p('egg-duck', 'Duck eggs', 'meat-eggs', 'eggs', 'freshly-farm', [['6 pcs', 96, 110]], { tags: ['local', 'new'] }),

  // Dairy & bakery
  p('dairy-milk', 'Toned milk', 'dairy-bakery', 'milk-curd', 'freshly-dairy', [['500 ml', 28, 30], ['1 L', 54, 60]], { tags: ['bestseller'] }),
  p('dairy-curd', 'Curd (doi)', 'dairy-bakery', 'milk-curd', 'freshly-dairy', [['400 g', 40, 45]], { tags: ['bestseller'] }),
  p('dairy-paneer', 'Paneer, fresh', 'dairy-bakery', 'paneer-butter', 'freshly-dairy', [['200 g', 90, 105]]),
  p('dairy-butter', 'Butter, salted', 'dairy-bakery', 'paneer-butter', 'freshly-dairy', [['100 g', 58, 62]]),
  p('dairy-ghee', 'Cow ghee', 'dairy-bakery', 'paneer-butter', 'freshly-dairy', [['200 ml', 165, 190], ['500 ml', 390, 460]], { tags: ['local'] }),
  p('dairy-cheese', 'Cheese slices', 'dairy-bakery', 'paneer-butter', 'freshly-dairy', [['10 slices (200 g)', 140, 155]]),
  p('bakery-white-bread', 'White bread', 'dairy-bakery', 'breads', 'freshly-pantry', [['400 g', 40, 45]], { store: 'panbazar-bakery' }),
  p('bakery-brown-bread', 'Whole wheat bread', 'dairy-bakery', 'breads', 'freshly-pantry', [['400 g', 45, 50]], { store: 'panbazar-bakery', tags: ['new'] }),
  p('bakery-buns', 'Burger buns', 'dairy-bakery', 'breads', 'freshly-pantry', [['6 pcs', 30, 38]], { store: 'panbazar-bakery' }),

  // Rice, atta & dal
  p('rice-joha', 'Joha rice', 'rice-atta-dal', 'rice', 'dhansiri', [['1 kg', 130, 150], ['5 kg', 620, 750]], { tags: ['local', 'bestseller'], desc: 'Short-grain aromatic joha, the rice for payas and special meals. GI-tagged, grown in upper Assam.', highlights: [['Source', 'Golaghat, Assam'], ['Tag', 'GI-tagged'], ['Grain', 'Short, aromatic']] }),
  p('rice-basmati', 'Basmati rice', 'rice-atta-dal', 'rice', 'freshly-pantry', [['1 kg', 140, 175], ['5 kg', 660, 850]]),
  p('rice-everyday', 'Everyday rice, aijong', 'rice-atta-dal', 'rice', 'dhansiri', [['5 kg', 290, 340], ['10 kg', 560, 680]], { tags: ['local'] }),
  p('rice-black', 'Black rice', 'rice-atta-dal', 'rice', 'dhansiri', [['500 g', 140, 160]], { tags: ['local', 'organic'] }),
  p('atta-wheat', 'Whole wheat atta', 'rice-atta-dal', 'atta', 'freshly-pantry', [['1 kg', 52, 60], ['5 kg', 235, 290]], { tags: ['bestseller'] }),
  p('atta-poha', 'Poha (chira)', 'rice-atta-dal', 'atta', 'freshly-pantry', [['500 g', 45, 55]], { tags: ['local'] }),
  p('dal-masoor', 'Masoor dal', 'rice-atta-dal', 'dal', 'freshly-pantry', [['500 g', 62, 72], ['1 kg', 120, 140]], { tags: ['bestseller'] }),
  p('dal-moong', 'Moong dal', 'rice-atta-dal', 'dal', 'freshly-pantry', [['500 g', 78, 90]]),
  p('dal-toor', 'Toor dal', 'rice-atta-dal', 'dal', 'freshly-pantry', [['1 kg', 165, 190]]),
  p('dal-chana', 'Kabuli chana', 'rice-atta-dal', 'dal', 'freshly-pantry', [['500 g', 68, 80]]),

  // Oil & masala
  p('oil-mustard', 'Mustard oil, kachi ghani', 'oil-masala', 'oils', 'nilachal', [['1 L', 175, 195], ['5 L', 850, 960]], { tags: ['bestseller', 'local'] }),
  p('oil-sunflower', 'Sunflower oil', 'oil-masala', 'oils', 'freshly-pantry', [['1 L', 150, 170]]),
  p('spice-turmeric', 'Turmeric powder', 'oil-masala', 'spices', 'nilachal', [['100 g', 32, 38], ['200 g', 60, 74]], { tags: ['local'] }),
  p('spice-red-chilli', 'Red chilli powder', 'oil-masala', 'spices', 'nilachal', [['100 g', 38, 45]]),
  p('spice-cumin', 'Cumin seeds (jeera)', 'oil-masala', 'spices', 'nilachal', [['100 g', 55, 65]]),
  p('spice-pepper', 'Black pepper, whole', 'oil-masala', 'spices', 'nilachal', [['50 g', 62, 78]], { tags: ['local'] }),
  p('salt-iodised', 'Iodised salt', 'oil-masala', 'salt-sugar', 'freshly-pantry', [['1 kg', 24, 28]]),
  p('sugar-white', 'Sugar', 'oil-masala', 'salt-sugar', 'freshly-pantry', [['1 kg', 48, 52]]),

  // Snacks & drinks
  p('snack-chips', 'Potato chips, salted', 'snacks-drinks', 'chips-namkeen', 'crunchwell', [['52 g', 20, 20], ['130 g', 45, 50]], { tags: ['bestseller'] }),
  p('snack-namkeen', 'Namkeen mixture', 'snacks-drinks', 'chips-namkeen', 'crunchwell', [['200 g', 55, 60]]),
  p('snack-peanuts', 'Roasted peanuts', 'snacks-drinks', 'chips-namkeen', 'crunchwell', [['200 g', 48, 60]]),
  p('snack-biscuits', 'Tea biscuits', 'snacks-drinks', 'biscuits', 'crunchwell', [['250 g', 30, 35]]),
  p('snack-cookies', 'Chocolate chip cookies', 'snacks-drinks', 'biscuits', 'crunchwell', [['150 g', 45, 55]], { tags: ['new'] }),
  p('snack-chocolate', 'Dark chocolate bar', 'snacks-drinks', 'biscuits', 'crunchwell', [['80 g', 95, 110]]),
  p('snack-noodles', 'Instant noodles', 'snacks-drinks', 'chips-namkeen', 'crunchwell', [['4 pack (280 g)', 56, 60]], { tags: ['bestseller'] }),
  p('drink-orange-juice', 'Orange juice', 'snacks-drinks', 'drinks', 'freshly-pantry', [['1 L', 110, 125]]),
  p('drink-coconut-water', 'Tender coconut water', 'snacks-drinks', 'drinks', 'freshly-pantry', [['200 ml', 40, 45]], { tags: ['new'] }),

  // Tea & coffee
  p('tea-ctc', 'Assam CTC tea', 'tea-coffee', 'tea', 'luit-tea', [['250 g', 120, 150], ['500 g', 230, 290]], { tags: ['bestseller', 'local'], desc: 'Strong, malty CTC from a single Jorhat estate. Brews a deep red liquor that takes milk well.', highlights: [['Source', 'Jorhat, Assam'], ['Flush', 'Second flush'], ['Cups', 'About 125 per 250 g']] }),
  p('tea-orthodox', 'Assam orthodox whole leaf', 'tea-coffee', 'tea', 'luit-tea', [['100 g', 180, 210]], { tags: ['local'] }),
  p('tea-green', 'Green tea bags', 'tea-coffee', 'tea', 'luit-tea', [['25 bags', 150, 170]]),
  p('coffee-instant', 'Instant coffee', 'tea-coffee', 'coffee', 'freshly-pantry', [['50 g', 165, 180]]),
  p('coffee-filter', 'Filter coffee powder', 'tea-coffee', 'coffee', 'freshly-pantry', [['200 g', 150, 185]]),

  // Assam specials
  p('as-bhut-jolokia', 'Bhut jolokia pickle', 'assam-specials', 'pickles', 'dhansiri', [['200 g', 160, 180]], { tags: ['local', 'bestseller'], desc: 'Ghost pepper pickle in mustard oil. Seriously hot: a pea-sized dab is a serving.' }),
  p('as-bamboo-shoot', 'Bamboo shoot (khorisa)', 'assam-specials', 'pickles', 'dhansiri', [['200 g', 90, 110]], { tags: ['local'] }),
  p('as-ou-tenga', 'Ou tenga (elephant apple)', 'assam-specials', 'traditional', 'freshly-farm', [['2 pcs', 40, 50]], { tags: ['local'] }),
  p('as-til-pitha', 'Til pitha', 'assam-specials', 'traditional', 'dhansiri', [['6 pcs', 90, 100]], { tags: ['local', 'new'], desc: 'Rice-flour rolls filled with black sesame and jaggery, made the same morning.' }),
  p('as-narikol-laru', 'Narikol laru', 'assam-specials', 'traditional', 'dhansiri', [['8 pcs', 80, 90]], { tags: ['local'] }),
  p('as-honey', 'Assam forest honey', 'assam-specials', 'traditional', 'dhansiri', [['250 g', 220, 260]], { tags: ['local', 'organic'] }),
  p('as-jaggery', 'Jaggery (gur)', 'assam-specials', 'traditional', 'dhansiri', [['500 g', 60, 75]], { tags: ['local'] }),

  // Home & personal care
  p('home-dishwash', 'Dishwash liquid', 'home-care', 'cleaning', 'home-leaf', [['500 ml', 99, 115]]),
  p('home-detergent', 'Detergent powder', 'home-care', 'cleaning', 'home-leaf', [['1 kg', 110, 125]]),
  p('home-floor-cleaner', 'Floor cleaner', 'home-care', 'cleaning', 'home-leaf', [['1 L', 150, 185]]),
  p('home-garbage-bags', 'Garbage bags, medium', 'home-care', 'cleaning', 'home-leaf', [['30 bags', 85, 99]]),
  p('care-soap', 'Bath soap', 'home-care', 'personal-care', 'home-leaf', [['3 x 100 g', 99, 120]]),
  p('care-toothpaste', 'Toothpaste', 'home-care', 'personal-care', 'home-leaf', [['150 g', 95, 105]]),
  p('care-handwash', 'Hand wash', 'home-care', 'personal-care', 'home-leaf', [['200 ml', 65, 75]]),
];

export const BANNERS: Banner[] = [
  { id: 'b-morning', title: 'Picked this morning', subtitle: 'Vegetables from Kamrup farms, at your door in minutes', cta: 'Shop fresh', image: 'banner-vegetables', href: '/category/fruits-vegetables' },
  { id: 'b-fish', title: 'Today\u2019s river catch', subtitle: 'Rohu, catla and pabda, cleaned and cut to order', cta: 'See the catch', image: 'banner-fish', href: '/category/fish-seafood' },
  { id: 'b-tea', title: 'Tea from Jorhat estates', subtitle: 'Second-flush CTC and whole-leaf orthodox', cta: 'Browse tea', image: 'banner-tea', href: '/category/tea-coffee' },
  { id: 'b-local', title: 'A taste of home', subtitle: 'Pitha, laru, khorisa and bhut jolokia pickle', cta: 'Shop Assam specials', image: 'banner-assam', href: '/category/assam-specials' },
];

export const COUPONS: Coupon[] = [
  { code: 'NAMASKAR', title: '\u20b9100 off your first order', description: 'For new customers on orders above \u20b9299.', type: 'flat', value: 100, minOrder: 299, expiresAt: '2027-03-31', firstOrderOnly: true },
  { code: 'FRESH15', title: '15% off fruits and vegetables', description: 'Up to \u20b975 off on orders above \u20b9249.', type: 'percent', value: 15, maxDiscount: 75, minOrder: 249, expiresAt: '2027-01-31' },
  { code: 'FREEDEL', title: 'Free delivery', description: 'No delivery fee on any order above \u20b999.', type: 'free_delivery', value: 0, minOrder: 99, expiresAt: '2027-01-15' },
  { code: 'BIHU50', title: '\u20b950 off for Magh Bihu', description: 'On orders above \u20b9499.', type: 'flat', value: 50, minOrder: 499, expiresAt: '2027-01-20' },
  { code: 'TEATIME', title: '10% off tea and snacks', description: 'Up to \u20b960 off on orders above \u20b9199.', type: 'percent', value: 10, maxDiscount: 60, minOrder: 199, expiresAt: '2027-02-28' },
];

const REVIEW_POOL: [string, number, string][] = [
  ['Ananya B.', 5, 'Arrived in about ten minutes and was properly fresh. Ordering again.'],
  ['Rupam D.', 4, 'Good quality. Packing was neat and nothing was bruised.'],
  ['Priyanka S.', 5, 'Better than what I get at the evening market, honestly.'],
  ['Kaushik G.', 4, 'Quantity was exactly as described. Price is fair.'],
  ['Mitali K.', 3, 'Fine overall, but one piece was smaller than I expected.'],
  ['Dhruba N.', 5, 'The rider called before arriving and the order was complete.'],
  ['Juri H.', 4, 'Reliable. This has become part of my weekly order.'],
  ['Bhaskar P.', 5, 'Tastes like home. Glad this is available in the city.'],
];

export function reviewsFor(productId: string): Review[] {
  const h = hash(productId);
  const count = 3 + (h % 3);
  return Array.from({ length: count }, (_, i) => {
    const [author, rating, comment] = REVIEW_POOL[(h + i * 3) % REVIEW_POOL.length];
    return {
      id: `${productId}-r${i + 1}`,
      productId,
      author,
      rating,
      comment,
      date: new Date(Date.UTC(2026, 11, 22) - (i * 5 + (h % 6)) * 86400_000).toISOString(),
      storeReply: rating <= 3 ? 'Sorry about that. We have shared this with the hub team and added a credit to your wallet.' : undefined,
    };
  });
}

// ---------- Lookups ----------

const productIndex = new Map(PRODUCTS.map((x) => [x.id, x]));
const categoryIndex = new Map(CATEGORIES.map((x) => [x.id, x]));
const brandIndex = new Map(BRANDS.map((x) => [x.id, x]));
const storeIndex = new Map(STORES.map((x) => [x.id, x]));

export const getProduct = (id: string) => productIndex.get(id);
export const getCategory = (idOrSlug: string) => categoryIndex.get(idOrSlug);
export const getBrand = (id: string) => brandIndex.get(id);
export const getStore = (id: string) => storeIndex.get(id);
export const getVariant = (productId: string, variantId: string) => productIndex.get(productId)?.variants.find((v) => v.id === variantId);
export const productsInCategory = (categoryId: string, subcategoryId?: string) =>
  PRODUCTS.filter((x) => x.categoryId === categoryId && (!subcategoryId || x.subcategoryId === subcategoryId));
export const productsByTag = (tag: ProductTag) => PRODUCTS.filter((x) => x.tags.includes(tag));
export const productsInStore = (storeId: string) => PRODUCTS.filter((x) => x.storeId === storeId);
export const productsByBrand = (brandId: string) => PRODUCTS.filter((x) => x.brandId === brandId);
export const discountPercent = (v: ProductVariant) => (v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0);
export const findServiceArea = (pincode: string) => SERVICE_AREAS.find((a) => a.pincode === pincode.trim());

export type SortKey = 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'discount' | 'newest';

export interface ProductQuery {
  text?: string;
  categoryId?: string;
  subcategoryId?: string;
  brandIds?: string[];
  storeId?: string;
  tag?: ProductTag;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  diet?: 'veg' | 'nonveg';
  sort?: SortKey;
}

function scoreText(product: Product, q: string): number {
  const name = product.name.toLowerCase();
  const cat = getCategory(product.categoryId)?.name.toLowerCase() ?? '';
  if (name.startsWith(q)) return 100;
  if (name.split(/[\s,()]+/).some((w) => w.startsWith(q))) return 80;
  if (name.includes(q)) return 60;
  if (cat.includes(q)) return 30;
  if (product.description.toLowerCase().includes(q)) return 10;
  return 0;
}

export function queryProducts(query: ProductQuery): Product[] {
  const q = query.text?.trim().toLowerCase();
  let list = PRODUCTS.map((product) => ({ product, score: q ? scoreText(product, q) : 1 })).filter((x) => x.score > 0);
  list = list.filter(({ product }) => {
    const v = product.variants[0];
    if (query.categoryId && product.categoryId !== query.categoryId) return false;
    if (query.subcategoryId && product.subcategoryId !== query.subcategoryId) return false;
    if (query.brandIds?.length && !query.brandIds.includes(product.brandId)) return false;
    if (query.storeId && product.storeId !== query.storeId) return false;
    if (query.tag && !product.tags.includes(query.tag)) return false;
    if (query.minPrice != null && v.price < query.minPrice) return false;
    if (query.maxPrice != null && v.price > query.maxPrice) return false;
    if (query.inStockOnly && !product.variants.some((x) => x.inStock)) return false;
    if (query.diet && product.diet !== query.diet) return false;
    return true;
  });
  const sort = query.sort ?? 'relevance';
  list.sort((a, b) => {
    const va = a.product.variants[0];
    const vb = b.product.variants[0];
    switch (sort) {
      case 'price_asc': return va.price - vb.price;
      case 'price_desc': return vb.price - va.price;
      case 'rating': return b.product.rating - a.product.rating;
      case 'discount': return discountPercent(vb) - discountPercent(va);
      case 'newest': return b.product.createdAt.localeCompare(a.product.createdAt);
      default: return b.score - a.score || b.product.popularity - a.product.popularity;
    }
  });
  return list.map((x) => x.product);
}

/** Closest product names for a query with no results ("did you mean"). */
export function suggestTerms(text: string, limit = 4): string[] {
  const q = text.trim().toLowerCase();
  if (!q) return [];
  const dist = (a: string, b: string) => {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  };
  const words = new Set<string>();
  PRODUCTS.forEach((x) => x.name.toLowerCase().split(/[\s,()]+/).filter((w) => w.length > 2).forEach((w) => words.add(w)));
  return [...words]
    .map((w) => ({ w, d: dist(q, w) }))
    .filter((x) => x.d <= Math.max(2, Math.floor(q.length / 3)))
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map((x) => x.w);
}

export const TRENDING_SEARCHES = ['kaji nemu', 'rohu', 'joha rice', 'eggs', 'paneer', 'assam tea', 'mustard oil', 'til pitha'];
