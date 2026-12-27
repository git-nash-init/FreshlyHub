'use client';

import { useSearchParams } from 'next/navigation';
import { InventoryView } from './InventoryView';

/** `?store=...` opens the page on one store's stock. */
export function InventoryFromQuery() {
  const initialStore = useSearchParams().get('store') ?? undefined;
  return <InventoryView key={initialStore ?? ''} initialStore={initialStore} />;
}
