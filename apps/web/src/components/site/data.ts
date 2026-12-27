/**
 * Seed data for server-rendered marketing pages.
 *
 * These come from the data and utility files directly, not from the
 * `@freshlyhub/core` index: the index also re-exports the client stores and
 * hooks, which a Server Component must not pull into its module graph.
 * Client components can keep importing from `@freshlyhub/core`.
 */
export { BRANDS, CATEGORIES, COUPONS, PRODUCTS, SERVICE_AREAS, STORES, getCategory, getProduct, getStore } from '@freshlyhub/core/src/data/catalog';
export { BLOG_POSTS, FAQS, LEGAL_DOCS } from '@freshlyhub/core/src/data/content';
export { formatDate, formatPrice } from '@freshlyhub/core/src/utils/format';
export { DEFAULT_SETTINGS } from '@freshlyhub/core/src/utils/pricing';

/**
 * Canonical origin used by the sitemap, robots file and metadata. Set NEXT_PUBLIC_SITE_URL to pin it.
 * Without it, a Vercel build uses the project's production address, and a local build a placeholder.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://freshlyhub.example')
).replace(/\/+$/, '');

/** Placeholder contact details for the demo build. */
export const CONTACT = {
  phone: '1800 000 0000',
  phoneHref: 'tel:18001232020',
  email: 'help@freshlyhub.example',
  ridersEmail: 'riders@freshlyhub.example',
  partnersEmail: 'partners@freshlyhub.example',
  hours: 'Every day, 6 am to 11:30 pm',
} as const;

export interface NavLink {
  href: string;
  label: string;
}

export const PRIMARY_NAV: NavLink[] = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/areas', label: 'Areas' },
  { href: '/deliver', label: 'Deliver with us' },
  { href: '/partner-stores', label: 'Partner stores' },
  { href: '/faq', label: 'Help' },
];

export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: 'Shop',
    links: [
      { href: '/shop', label: 'Start shopping' },
      { href: '/deals', label: 'Today\u2019s deals' },
      { href: '/offers', label: 'Offers and coupons' },
      { href: '/stores', label: 'Stores near you' },
      { href: '/search', label: 'Search products' },
    ],
  },
  {
    title: 'FreshlyHub',
    links: [
      { href: '/about', label: 'About us' },
      { href: '/how-it-works', label: 'How it works' },
      { href: '/areas', label: 'Areas we deliver to' },
      { href: '/blog', label: 'Blog' },
      { href: '/download', label: 'Get the app' },
    ],
  },
  {
    title: 'Work with us',
    links: [
      { href: '/deliver', label: 'Deliver with us' },
      { href: '/partner-stores', label: 'Sell through FreshlyHub' },
    ],
  },
  {
    title: 'Help',
    links: [
      { href: '/faq', label: 'Common questions' },
      { href: '/contact', label: 'Contact us' },
      { href: '/account', label: 'Your account' },
    ],
  },
];

export const LEGAL_NAV: NavLink[] = [
  { href: '/legal/terms', label: 'Terms' },
  { href: '/legal/privacy', label: 'Privacy' },
  { href: '/legal/refunds', label: 'Refunds' },
  { href: '/legal/returns', label: 'Returns' },
  { href: '/legal/cancellation', label: 'Cancellation' },
];

/** Where the fresh range comes from. Each line matches the origin recorded on the products themselves. */
export const SOURCES: [what: string, where: string][] = [
  ['Vegetables and greens', 'Farms around Kamrup, Barpeta and Hajo, twice a day'],
  ['River fish', 'Brahmaputra catch, bought at the Uzan Bazar landing before sunrise'],
  ['Milk, curd and paneer', 'Dairies in Sonapur'],
  ['Kaji nemu', 'Nalbari, the GI-tagged Assam lemon'],
  ['Joha and black rice', 'Growers in Golaghat'],
  ['Tea', 'Estates in Jorhat'],
];
