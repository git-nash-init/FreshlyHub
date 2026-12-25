import type { Metadata } from 'next';
import { ProductsView } from './ProductsView';

export const metadata: Metadata = { title: 'Products' };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const category = one(query.category);
  const brand = one(query.brand);
  const store = one(query.store);
  // The key remounts the list when a link changes the filters, so the new filters take effect.
  return <ProductsView key={`${category ?? ''}|${brand ?? ''}|${store ?? ''}`} initialCategory={category} initialBrand={brand} initialStore={store} />;
}
