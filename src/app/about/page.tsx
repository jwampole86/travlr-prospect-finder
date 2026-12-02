import type { Metadata } from 'next';
import AboutContent from './components/AboutContent';

export const metadata: Metadata = {
  title: 'About | AVYRO AI',
  description: 'AVYRO AI develops the technology that modern vacation rental operations run on: how we find, understand and run properties, how the dual-path analysis works, what we believe, and what is built today versus planned. NAVEO Stays and NAVEO Homes are the first businesses built on it.',
};

export default function AboutPage() {
  return <AboutContent />;
}
