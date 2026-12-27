'use client';

import { useSearchParams } from 'next/navigation';
import { ProductsView } from './ProductsView';

/** `?category=`, `?brand=` and `?store=` open the list already filtered. */
export function ProductsFromQuery() {
  const query = useSearchParams();
  const category = query.get('category') ?? undefined;
  const brand = query.get('brand') ?? undefined;
  const store = query.get('store') ?? undefined;
  // The key remounts the list when a link changes the filters, so the new filters take effect.
  return <ProductsView key={`${category ?? ''}|${brand ?? ''}|${store ?? ''}`} initialCategory={category} initialBrand={brand} initialStore={store} />;
}
