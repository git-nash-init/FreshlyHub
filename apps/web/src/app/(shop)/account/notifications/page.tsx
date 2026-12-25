import type { Metadata } from 'next';
import { NotificationsView } from '@/components/account/NotificationsView';

export const metadata: Metadata = { title: 'Notifications', robots: { index: false } };

export default function Page() {
  return <NotificationsView />;
}
