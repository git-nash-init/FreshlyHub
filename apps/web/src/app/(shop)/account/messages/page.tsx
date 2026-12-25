import type { Metadata } from 'next';
import { MessagesView } from '@/components/account/MessagesView';

export const metadata: Metadata = { title: 'Messages', robots: { index: false } };

export default function Page() {
  return <MessagesView />;
}
