'use client';

import { useSearchParams } from 'next/navigation';
import { SupportView, type PriorityFilter } from '@/components/ops/SupportView';

const PRIORITIES: PriorityFilter[] = ['urgent_high', 'urgent', 'high', 'medium', 'low'];

/** `?priority=urgent_high` is how the dashboard links to tickets that need attention first. */
export function SupportFromQuery() {
  const priority = useSearchParams().get('priority');
  const initial = PRIORITIES.find((value) => value === priority);
  return <SupportView key={initial ?? 'all'} initialPriority={initial} />;
}
