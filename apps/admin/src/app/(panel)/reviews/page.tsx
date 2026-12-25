import type { Metadata } from 'next';
import { ReviewsView } from '@/components/ops/ReviewsView';

export const metadata: Metadata = { title: 'Reviews' };

export default function Page() {
  return <ReviewsView />;
}
