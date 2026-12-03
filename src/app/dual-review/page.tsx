import type { Metadata } from 'next';
import AppLayout from '@/components/AppLayout';
import DualReviewView from './DualReviewView';

export const metadata: Metadata = { title: 'Dual-path review | AVYRO AI', robots: { index: false, follow: false } };

export default function DualReviewPage() {
  return (
    <AppLayout>
      <DualReviewView />
    </AppLayout>
  );
}
