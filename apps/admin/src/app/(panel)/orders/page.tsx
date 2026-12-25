import type { Metadata } from 'next';
import { OrdersView, type OrderAttention } from '@/components/ops/OrdersView';
import type { OrderTab } from '@/components/ops/status';

export const metadata: Metadata = { title: 'Orders' };

type Query = Promise<Record<string, string | string[] | undefined>>;
const TABS: OrderTab[] = ['all', 'new', 'packing', 'out_for_delivery', 'delivered', 'cancelled'];

/** `?status=packing` opens a tab; `?filter=unassigned` or `?filter=late` is how the dashboard links in. */
export default async function Page({ searchParams }: { searchParams: Query }) {
  const { status, filter } = await searchParams;
  const tab = TABS.find((value) => value === status);
  const attention: OrderAttention | undefined = filter === 'unassigned' || filter === 'late' ? filter : undefined;
  return <OrdersView key={`${tab ?? 'all'}-${attention ?? 'none'}`} initialTab={tab} attention={attention} />;
}
