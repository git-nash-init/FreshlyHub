import { getBrand } from '@freshlyhub/core/src/data/catalog';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ListingFallback } from '@/components/shop/ListingFallback';
import { BrandView } from '@/components/shop/views/BrowseViews';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const brand = getBrand(id);
  if (!brand) return { title: 'Brand not found' };
  return { title: brand.name, description: `Shop ${brand.name} from ${brand.origin} on FreshlyHub.` };
}

export default async function BrandPage({ params }: Props) {
  const { id } = await params;
  return (
    <Suspense fallback={<ListingFallback />}>
      <BrandView id={id} />
    </Suspense>
  );
}
