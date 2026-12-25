import type { Metadata } from 'next';
import { CampaignsView } from './CampaignsView';

export const metadata: Metadata = { title: 'Push campaigns' };

export default function CampaignsPage() {
  return <CampaignsView />;
}
