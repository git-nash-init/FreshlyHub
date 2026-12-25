import type { Metadata } from 'next';
import { InventoryView } from './InventoryView';

export const metadata: Metadata = { title: 'Inventory' };

export default async function InventoryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { store } = await searchParams;
  const initialStore = Array.isArray(store) ? store[0] : store;
  return <InventoryView key={initialStore ?? ''} initialStore={initialStore} />;
}
