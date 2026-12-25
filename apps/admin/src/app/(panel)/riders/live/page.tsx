import type { Metadata } from 'next';
import { RidersLiveView } from '@/components/ops/RidersLiveView';

export const metadata: Metadata = { title: 'Live map' };

export default function Page() {
  return <RidersLiveView />;
}
