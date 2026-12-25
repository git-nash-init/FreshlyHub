import type { Metadata } from 'next';
import { PointsView } from '@/components/account/PointsView';

export const metadata: Metadata = { title: 'Points', robots: { index: false } };

export default function Page() {
  return <PointsView />;
}
