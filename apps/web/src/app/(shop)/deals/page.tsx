import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ListingFallback } from '@/components/shop/ListingFallback';
import { DealsView } from '@/components/shop/views/BrowseViews';

export const metadata: Metadata = {
  title: 'Deals',
  description: 'Everything on offer at FreshlyHub today.',
};

export default function DealsPage() {
  return (
    <Suspense fallback={<ListingFallback />}>
      <DealsView />
    </Suspense>
  );
}
