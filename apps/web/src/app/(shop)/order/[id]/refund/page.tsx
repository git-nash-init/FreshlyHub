import type { Metadata } from 'next';
import { RefundView } from '@/components/account/RefundView';

export const metadata: Metadata = { title: 'Request a refund', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RefundView id={id} />;
}
