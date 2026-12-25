import type { Metadata } from 'next';
import { LegalView } from './LegalView';

export const metadata: Metadata = { title: 'Legal pages' };

export default function LegalPage() {
  return <LegalView />;
}
