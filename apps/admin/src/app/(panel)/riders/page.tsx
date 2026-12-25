import type { Metadata } from 'next';
import { RidersView } from '@/components/ops/RidersView';

export const metadata: Metadata = { title: 'Delivery partners' };

type Query = Promise<Record<string, string | string[] | undefined>>;
const KYC = ['in_review', 'approved', 'rejected', 'not_started'] as const;

/** `?kyc=in_review` is how the dashboard links to applications waiting for a decision. */
export default async function Page({ searchParams }: { searchParams: Query }) {
  const { kyc } = await searchParams;
  const initial = KYC.find((value) => value === kyc);
  return <RidersView key={initial ?? 'all'} initialKyc={initial} />;
}
