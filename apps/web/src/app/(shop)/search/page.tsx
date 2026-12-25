import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ListingFallback } from '@/components/shop/ListingFallback';
import { SearchView } from '@/components/shop/views/SearchView';

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 60);
  return { title: query ? `Search results for ${query}` : 'Search', robots: { index: false } };
}

export default function SearchPage() {
  return (
    <Suspense fallback={<ListingFallback />}>
      <SearchView />
    </Suspense>
  );
}
