import type { Metadata } from 'next';
import ContactSalesContent from './components/ContactSalesContent';

export const metadata: Metadata = {
  title: 'Contact Sales | AVYRO AI Enterprise',
  description: 'Talk to our sales team about AVYRO AI Enterprise — full platform access with custom limits, integrations, and dedicated support.',
};

export default function ContactSalesPage() {
  return <ContactSalesContent />;
}
