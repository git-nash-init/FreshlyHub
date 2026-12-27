import type { Metadata } from 'next';
import { WithRouteId } from '@/components/RouteId';
import { exportedIds } from '@/lib/export';
import { CustomerDetailView } from '@/components/ops/CustomerDetailView';

export const metadata: Metadata = { title: 'Customer' };

export const generateStaticParams = exportedIds;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <WithRouteId key={id} id={id}>
      <CustomerDetailView id={id} />
    </WithRouteId>
  );
}
