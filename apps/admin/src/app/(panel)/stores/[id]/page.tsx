import type { Metadata } from 'next';
import { WithRouteId } from '@/components/RouteId';
import { exportedIds } from '@/lib/export';
import { StoreEditView } from './StoreEditView';

export const metadata: Metadata = { title: 'Edit store' };

export const generateStaticParams = exportedIds;

export default async function StorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <WithRouteId key={id} id={decodeURIComponent(id)}>
      <StoreEditView id={decodeURIComponent(id)} />
    </WithRouteId>
  );
}
