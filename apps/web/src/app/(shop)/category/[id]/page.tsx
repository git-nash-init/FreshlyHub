import { getCategory } from '@freshlyhub/core/src/data/catalog';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ListingFallback } from '@/components/shop/ListingFallback';
import { CategoryView } from '@/components/shop/views/BrowseViews';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const category = getCategory(id);
  if (!category) return { title: 'Category not found' };
  return { title: category.name, description: `${category.blurb}. Delivered across Guwahati in minutes.` };
}

export default async function CategoryPage({ params }: Props) {
  const { id } = await params;
  return (
    <Suspense fallback={<ListingFallback />}>
      <CategoryView id={id} />
    </Suspense>
  );
}
