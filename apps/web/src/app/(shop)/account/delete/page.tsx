import type { Metadata } from 'next';
import { DeleteAccountView } from '@/components/account/DeleteAccountView';

export const metadata: Metadata = { title: 'Delete account', robots: { index: false } };

export default function Page() {
  return <DeleteAccountView />;
}
