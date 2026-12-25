import type { Metadata } from 'next';
import { StoresView } from './StoresView';

export const metadata: Metadata = { title: 'Stores and hubs' };

export default function StoresPage() {
  return <StoresView />;
}
