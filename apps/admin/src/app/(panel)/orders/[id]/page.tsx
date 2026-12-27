import type { Metadata } from 'next';
import { WithRouteId } from '@/components/RouteId';
import { exportedIds } from '@/lib/export';
import { OrderDetailView } from '@/components/ops/OrderDetailView';

export const metadata: Metadata = { title: 'Order' };

export const generateStaticParams = exportedIds;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <WithRouteId key={id} id={id}>
      <OrderDetailView id={id} />
    </WithRouteId>
  );
}
