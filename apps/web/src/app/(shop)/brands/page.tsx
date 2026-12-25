import type { Metadata } from 'next';
import { BrandsView } from '@/components/shop/views/BrowseViews';

export const metadata: Metadata = {
  title: 'Brands',
  description: 'House labels and makers from Assam and beyond, all on FreshlyHub.',
};

export default function BrandsPage() {
  return <BrandsView />;
}
