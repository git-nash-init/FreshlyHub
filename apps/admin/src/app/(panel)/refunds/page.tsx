import type { Metadata } from 'next';
import { RefundsView } from '@/components/ops/RefundsView';

export const metadata: Metadata = { title: 'Refunds' };

export default function Page() {
  return <RefundsView />;
}
