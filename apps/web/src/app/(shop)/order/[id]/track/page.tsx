import type { Metadata } from 'next';
import { TrackView } from '@/components/account/TrackView';

export const metadata: Metadata = { title: 'Track order', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TrackView id={id} />;
}
