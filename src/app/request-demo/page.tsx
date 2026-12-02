import type { Metadata } from 'next';
import RequestDemoContent from './components/RequestDemoContent';

export const metadata: Metadata = {
  title: 'Request a demo | AVYRO AI',
  description: 'See AVYRO AI on your own market. Tell us how you find and onboard owners today and we will walk you through the platform.',
};

export default function RequestDemoPage() {
  return <RequestDemoContent />;
}
