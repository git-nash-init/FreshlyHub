import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/components/site/data';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Personal pages: nothing here is useful in search results.
      disallow: ['/account', '/cart', '/checkout', '/login'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
