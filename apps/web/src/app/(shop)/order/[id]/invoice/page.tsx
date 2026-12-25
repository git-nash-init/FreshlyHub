import type { Metadata } from 'next';
import { InvoiceView } from '@/components/account/InvoiceView';

export const metadata: Metadata = { title: 'Invoice', robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InvoiceView id={id} />;
}
