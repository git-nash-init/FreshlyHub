import type { Metadata } from 'next';
import { FaqsView } from './FaqsView';

export const metadata: Metadata = { title: 'Help articles' };

export default function FaqsPage() {
  return <FaqsView />;
}
