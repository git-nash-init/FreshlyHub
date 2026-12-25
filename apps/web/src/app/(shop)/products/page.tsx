import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ListingFallback } from '@/components/shop/ListingFallback';
import { ProductsView } from '@/components/shop/views/BrowseViews';

export const metadata: Metadata = {
  title: 'Products',
  description: 'Browse everything FreshlyHub delivers in Guwahati.',
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<ListingFallback />}>
      <ProductsView />
    </Suspense>
  );
}
