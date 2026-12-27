import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SupportFromQuery } from './FromQuery';

export const metadata: Metadata = { title: 'Support tickets' };

// The filters in the address are read in the browser, so this page can also be exported as a static file.
export default function Page() {
  return (
    <Suspense fallback={null}>
      <SupportFromQuery />
    </Suspense>
  );
}
