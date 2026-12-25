/** Sidebar structure. Every admin route appears here exactly once. */
export interface NavItem {
  href: string;
  label: string;
  /** Phosphor icon name, resolved in Shell.tsx. */
  icon: string;
}
export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { href: '/', label: 'Dashboard', icon: 'ChartBar' },
      { href: '/reports', label: 'Reports', icon: 'TrendUp' },
    ],
  },
  {
    label: 'Orders',
    items: [
      { href: '/orders', label: 'Orders', icon: 'Receipt' },
      { href: '/refunds', label: 'Refunds', icon: 'ArrowUUpLeft' },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { href: '/products', label: 'Products', icon: 'Package' },
      { href: '/categories', label: 'Categories', icon: 'SquaresFour' },
      { href: '/brands', label: 'Brands', icon: 'Tag' },
      { href: '/inventory', label: 'Inventory', icon: 'Stack' },
    ],
  },
  {
    label: 'Delivery',
    items: [
      { href: '/riders', label: 'Delivery partners', icon: 'Moped' },
      { href: '/riders/live', label: 'Live map', icon: 'MapTrifold' },
      { href: '/payouts', label: 'Payouts', icon: 'Bank' },
      { href: '/stores', label: 'Stores and hubs', icon: 'Storefront' },
      { href: '/zones', label: 'Service zones', icon: 'MapPin' },
    ],
  },
  {
    label: 'Customers',
    items: [
      { href: '/customers', label: 'Customers', icon: 'Users' },
      { href: '/support', label: 'Support tickets', icon: 'Headset' },
      { href: '/reviews', label: 'Reviews', icon: 'Star' },
    ],
  },
  {
    label: 'Marketing',
    items: [
      { href: '/promotions/banners', label: 'Banners', icon: 'Image' },
      { href: '/promotions/coupons', label: 'Coupons', icon: 'Ticket' },
      { href: '/promotions/deals', label: 'Flash deals', icon: 'Lightning' },
      { href: '/campaigns', label: 'Push campaigns', icon: 'Megaphone' },
      { href: '/rewards', label: 'Wallet and rewards', icon: 'Wallet' },
    ],
  },
  {
    label: 'Content',
    items: [
      { href: '/content/faqs', label: 'Help articles', icon: 'Question' },
      { href: '/content/blog', label: 'Blog', icon: 'Article' },
      { href: '/content/legal', label: 'Legal pages', icon: 'FileText' },
    ],
  },
  {
    label: 'Setup',
    items: [
      { href: '/settings', label: 'Settings', icon: 'Gear' },
      { href: '/staff', label: 'Staff and roles', icon: 'ShieldCheck' },
    ],
  },
];
