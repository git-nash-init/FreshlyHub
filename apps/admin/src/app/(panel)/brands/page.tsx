import type { Metadata } from 'next';
import { BrandsView } from './BrandsView';

export const metadata: Metadata = { title: 'Brands' };

export default function BrandsPage() {
  return <BrandsView />;
}
