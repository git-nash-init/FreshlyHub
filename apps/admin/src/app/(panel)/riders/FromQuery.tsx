'use client';

import { useSearchParams } from 'next/navigation';
import { RidersView } from '@/components/ops/RidersView';

const KYC = ['in_review', 'approved', 'rejected', 'not_started'] as const;

/** `?kyc=in_review` is how the dashboard links to applications waiting for a decision. */
export function RidersFromQuery() {
  const kyc = useSearchParams().get('kyc');
  const initial = KYC.find((value) => value === kyc);
  return <RidersView key={initial ?? 'all'} initialKyc={initial} />;
}
