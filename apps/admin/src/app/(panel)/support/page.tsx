import type { Metadata } from 'next';
import { SupportView, type PriorityFilter } from '@/components/ops/SupportView';

export const metadata: Metadata = { title: 'Support tickets' };

type Query = Promise<Record<string, string | string[] | undefined>>;
const PRIORITIES: PriorityFilter[] = ['urgent_high', 'urgent', 'high', 'medium', 'low'];

/** `?priority=urgent_high` is how the dashboard links to tickets that need attention first. */
export default async function Page({ searchParams }: { searchParams: Query }) {
  const { priority } = await searchParams;
  const initial = PRIORITIES.find((value) => value === priority);
  return <SupportView key={initial ?? 'all'} initialPriority={initial} />;
}
