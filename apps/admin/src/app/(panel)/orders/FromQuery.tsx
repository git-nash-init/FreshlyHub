'use client';

import { useSearchParams } from 'next/navigation';
import { OrdersView, type OrderAttention } from '@/components/ops/OrdersView';
import type { OrderTab } from '@/components/ops/status';

const TABS: OrderTab[] = ['all', 'new', 'packing', 'out_for_delivery', 'delivered', 'cancelled'];

/** `?status=packing` opens a tab; `?filter=unassigned` or `?filter=late` is how the dashboard links in. */
export function OrdersFromQuery() {
  const query = useSearchParams();
  const status = query.get('status');
  const filter = query.get('filter');
  const tab = TABS.find((value) => value === status);
  const attention: OrderAttention | undefined = filter === 'unassigned' || filter === 'late' ? filter : undefined;
  return <OrdersView key={`${tab ?? 'all'}-${attention ?? 'none'}`} initialTab={tab} attention={attention} />;
}
