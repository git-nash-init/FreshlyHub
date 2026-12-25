import type { Metadata } from 'next';
import { TicketDetailView } from '@/components/ops/TicketDetailView';

export const metadata: Metadata = { title: 'Support ticket' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TicketDetailView key={id} id={id} />;
}
