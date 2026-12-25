import type { Metadata } from 'next';
import { RateView } from '@/components/account/RateView';

export const metadata: Metadata = { title: 'Rate your order', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RateView id={id} />;
}
