import type { Metadata } from 'next';
import { WithRouteId } from '@/components/RouteId';
import { exportedIds } from '@/lib/export';
import { ProductEditView } from './ProductEditView';

export const metadata: Metadata = { title: 'Edit product' };

export const generateStaticParams = exportedIds;

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <WithRouteId key={id} id={decodeURIComponent(id)}>
      <ProductEditView id={decodeURIComponent(id)} />
    </WithRouteId>
  );
}
