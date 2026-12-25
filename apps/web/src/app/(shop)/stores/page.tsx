import type { Metadata } from 'next';
import { StoresView } from '@/components/shop/views/BrowseViews';

export const metadata: Metadata = {
  title: 'Stores near you',
  description: 'FreshlyHub hubs and partner counters that deliver across Guwahati.',
};

export default function StoresPage() {
  return <StoresView />;
}
