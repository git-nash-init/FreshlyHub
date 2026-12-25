import type { MetadataRoute } from 'next';

/** Brand colours from DESIGN.md: Tea Leaf green on a white canvas. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FreshlyHub: groceries in minutes',
    short_name: 'FreshlyHub',
    description: 'Fresh vegetables, fish, dairy and daily essentials from stores near you, delivered across Guwahati in minutes.',
    lang: 'en-IN',
    start_url: '/shop',
    scope: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#0C8346',
    categories: ['shopping', 'food'],
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/og-icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
    shortcuts: [
      { name: 'Today\u2019s deals', url: '/deals' },
      { name: 'Your cart', url: '/cart' },
    ],
  };
}
