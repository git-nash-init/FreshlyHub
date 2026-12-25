import type { Metadata } from 'next';
import { OffersView } from '@/components/shop/views/OffersView';

export const metadata: Metadata = {
  title: 'Offers and coupons',
  description: 'Coupon codes you can use on your FreshlyHub order.',
};

export default function OffersPage() {
  return <OffersView />;
}
