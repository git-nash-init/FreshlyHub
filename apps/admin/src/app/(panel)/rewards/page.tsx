import type { Metadata } from 'next';
import { RewardsView } from './RewardsView';

export const metadata: Metadata = { title: 'Wallet and rewards' };

export default function RewardsPage() {
  return <RewardsView />;
}
