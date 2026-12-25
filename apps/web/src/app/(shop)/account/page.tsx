import type { Metadata } from 'next';
import { OverviewView } from '@/components/account/OverviewView';

export const metadata: Metadata = { title: 'Your account', robots: { index: false } };

export default function Page() {
  return <OverviewView />;
}
