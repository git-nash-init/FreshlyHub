import type { Metadata } from 'next';
import { HomeView } from '@/components/shop/views/HomeView';

export const metadata: Metadata = {
  title: 'Shop groceries',
  description: 'Vegetables, fish, dairy, staples and Assam specials, delivered across Guwahati in minutes.',
};

export default function ShopHomePage() {
  return <HomeView />;
}
