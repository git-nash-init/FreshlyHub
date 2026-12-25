import type { Metadata } from 'next';
import { SupportNewView } from '@/components/account/SupportViews';

export const metadata: Metadata = { title: 'New support request', robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ orderId?: string | string[] }> }) {
  const { orderId } = await searchParams;
  return <SupportNewView orderId={typeof orderId === 'string' ? orderId : undefined} />;
}
