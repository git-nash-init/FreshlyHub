import type { Metadata } from 'next';
import { DashboardView } from '@/components/ops/DashboardView';

export const metadata: Metadata = { title: 'Dashboard' };

export default function Page() {
  return <DashboardView />;
}
