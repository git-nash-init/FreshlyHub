import type { MetadataRoute } from 'next';
import { BLOG_POSTS, CATEGORIES, LEGAL_DOCS, SITE_URL } from '@/components/site/data';

const PAGES: { path: string; changeFrequency: 'daily' | 'weekly' | 'monthly'; priority: number }[] = [
  { path: '', changeFrequency: 'weekly', priority: 1 },
  { path: '/shop', changeFrequency: 'daily', priority: 0.9 },
  { path: '/deals', changeFrequency: 'daily', priority: 0.7 },
  { path: '/offers', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/stores', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/areas', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/how-it-works', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/deliver', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/partner-stores', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/download', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/faq', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/blog', changeFrequency: 'weekly', priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((page) => ({ url: `${SITE_URL}${page.path}`, changeFrequency: page.changeFrequency, priority: page.priority })),
    ...CATEGORIES.map((category) => ({ url: `${SITE_URL}/category/${category.id}`, changeFrequency: 'daily' as const, priority: 0.7 })),
    ...BLOG_POSTS.map((post) => ({ url: `${SITE_URL}/blog/${post.slug}`, lastModified: post.date, changeFrequency: 'monthly' as const, priority: 0.4 })),
    ...LEGAL_DOCS.map((doc) => ({ url: `${SITE_URL}/legal/${doc.slug}`, lastModified: doc.updatedAt, changeFrequency: 'monthly' as const, priority: 0.2 })),
  ];
}
