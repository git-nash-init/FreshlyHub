import type { Metadata } from 'next';
import { DealsView } from './DealsView';

export const metadata: Metadata = { title: 'Flash deals' };

export default function DealsPage() {
  return <DealsView />;
}
