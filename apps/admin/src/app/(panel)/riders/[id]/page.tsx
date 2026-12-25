import type { Metadata } from 'next';
import { RiderDetailView } from '@/components/ops/RiderDetailView';

export const metadata: Metadata = { title: 'Delivery partner' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RiderDetailView key={id} id={id} />;
}
