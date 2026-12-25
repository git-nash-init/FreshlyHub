import type { Metadata } from 'next';
import { StoreEditView } from './StoreEditView';

export const metadata: Metadata = { title: 'Edit store' };

export default async function StorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StoreEditView id={decodeURIComponent(id)} />;
}
