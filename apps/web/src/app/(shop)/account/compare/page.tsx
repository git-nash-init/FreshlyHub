import type { Metadata } from 'next';
import { CompareView } from '@/components/account/CompareView';

export const metadata: Metadata = { title: 'Compare products', robots: { index: false } };

export default function Page() {
  return <CompareView />;
}
