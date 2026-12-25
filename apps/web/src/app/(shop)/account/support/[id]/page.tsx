import type { Metadata } from 'next';
import { TicketView } from '@/components/account/SupportViews';

export const metadata: Metadata = { title: 'Support request', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TicketView id={id} />;
}
