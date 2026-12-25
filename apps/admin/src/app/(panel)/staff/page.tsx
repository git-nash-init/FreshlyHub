import type { Metadata } from 'next';
import { StaffView } from './StaffView';

export const metadata: Metadata = { title: 'Staff and roles' };

export default function StaffPage() {
  return <StaffView />;
}
