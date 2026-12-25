import type { Metadata } from 'next';
import { SupportListView } from '@/components/account/SupportViews';

export const metadata: Metadata = { title: 'Support', robots: { index: false } };

export default function Page() {
  return <SupportListView />;
}
