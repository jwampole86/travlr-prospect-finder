import type { Metadata } from 'next';
import AboutContent from './components/AboutContent';

export const metadata: Metadata = {
  title: 'About | AVYRO AI',
  description: 'AVYRO AI develops the technology that modern vacation rental operations run on. NAVEO Stays and NAVEO Homes are the first businesses built on it, with AVA, our built-in assistant, helping the team.',
};

export default function AboutPage() {
  return <AboutContent />;
}
