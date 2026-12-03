import type { Metadata } from 'next';
import AppLayout from '@/components/AppLayout';
import CampaignSequencesView from './CampaignSequencesView';

export const metadata: Metadata = { title: 'Launch sequences | AVYRO AI', robots: { index: false, follow: false } };

export default function CampaignSequencesPage() {
  return (
    <AppLayout>
      <CampaignSequencesView />
    </AppLayout>
  );
}
