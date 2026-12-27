import type { Metadata } from 'next';
import { WithRouteId } from '@/components/RouteId';
import { exportedIds } from '@/lib/export';
import { RiderDetailView } from '@/components/ops/RiderDetailView';

export const metadata: Metadata = { title: 'Delivery partner' };

export const generateStaticParams = exportedIds;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <WithRouteId key={id} id={id}>
      <RiderDetailView id={id} />
    </WithRouteId>
  );
}
