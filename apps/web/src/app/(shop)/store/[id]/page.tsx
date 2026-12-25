import { getStore } from '@freshlyhub/core/src/data/catalog';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ListingFallback } from '@/components/shop/ListingFallback';
import { StoreView } from '@/components/shop/views/BrowseViews';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const store = getStore(id);
  if (!store) return { title: 'Store not found' };
  return { title: store.name, description: `${store.speciality}. ${store.address}.` };
}

export default async function StorePage({ params }: Props) {
  const { id } = await params;
  return (
    <Suspense fallback={<ListingFallback />}>
      <StoreView id={id} />
    </Suspense>
  );
}
