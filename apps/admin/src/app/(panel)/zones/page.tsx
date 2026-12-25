import type { Metadata } from 'next';
import { ZonesView } from './ZonesView';

export const metadata: Metadata = { title: 'Service zones' };

export default function ZonesPage() {
  return <ZonesView />;
}
