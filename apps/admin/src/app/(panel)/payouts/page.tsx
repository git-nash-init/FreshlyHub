import type { Metadata } from 'next';
import { PayoutsView } from '@/components/ops/PayoutsView';

export const metadata: Metadata = { title: 'Payouts' };

export default function Page() {
  return <PayoutsView />;
}
