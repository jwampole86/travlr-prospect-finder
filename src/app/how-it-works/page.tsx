import type { Metadata } from 'next';
import HowItWorksContent from './components/HowItWorksContent';

export const metadata: Metadata = {
  title: 'How it works | AVYRO AI',
  description: 'Find, onboard, operate, grow, with AVA by your side: how AVYRO AI takes a vacation rental operator from a list of homes to signed owners and running properties.',
};

export default function HowItWorksPage() {
  return <HowItWorksContent />;
}
