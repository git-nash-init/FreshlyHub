import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OrdersFromQuery } from './FromQuery';

export const metadata: Metadata = { title: 'Orders' };

// The filters in the address are read in the browser, so this page can also be exported as a static file.
export default function Page() {
  return (
    <Suspense fallback={null}>
      <OrdersFromQuery />
    </Suspense>
  );
}
