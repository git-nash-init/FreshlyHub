import type { Metadata } from 'next';
import { Suspense } from 'react';
import { InventoryFromQuery } from './FromQuery';

export const metadata: Metadata = { title: 'Inventory' };

// The filters in the address are read in the browser, so this page can also be exported as a static file.
export default function InventoryPage() {
  return (
    <Suspense fallback={null}>
      <InventoryFromQuery />
    </Suspense>
  );
}
