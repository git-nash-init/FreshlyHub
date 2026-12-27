import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductsFromQuery } from './FromQuery';

export const metadata: Metadata = { title: 'Products' };

// The filters in the address are read in the browser, so this page can also be exported as a static file.
export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsFromQuery />
    </Suspense>
  );
}
