import type { Metadata } from 'next';
import { OrderPlacedView } from '@/components/shop/views/OrderPlacedView';

export const metadata: Metadata = { title: 'Order placed', robots: { index: false } };

export default async function OrderPlacedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderPlacedView id={id} />;
}
