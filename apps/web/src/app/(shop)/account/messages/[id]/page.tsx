import type { Metadata } from 'next';
import { MessagesView } from '@/components/account/MessagesView';

export const metadata: Metadata = { title: 'Messages', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MessagesView threadId={id} />;
}
