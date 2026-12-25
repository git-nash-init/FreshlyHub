import type { Metadata } from 'next';
import { WalletView } from '@/components/account/WalletView';

export const metadata: Metadata = { title: 'Wallet', robots: { index: false } };

export default function Page() {
  return <WalletView />;
}
