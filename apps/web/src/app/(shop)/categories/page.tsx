import type { Metadata } from 'next';
import { CategoriesView } from '@/components/shop/views/BrowseViews';

export const metadata: Metadata = {
  title: 'All categories',
  description: 'Every FreshlyHub category and the shelves inside it.',
};

export default function CategoriesPage() {
  return <CategoriesView />;
}
