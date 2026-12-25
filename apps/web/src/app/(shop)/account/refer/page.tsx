import type { Metadata } from 'next';
import { ReferView } from '@/components/account/ReferView';

export const metadata: Metadata = { title: 'Refer and earn', robots: { index: false } };

export default function Page() {
  return <ReferView />;
}
