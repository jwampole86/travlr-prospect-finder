import type { Metadata } from 'next';
import ProductContent from './components/ProductContent';

export const metadata: Metadata = {
  title: 'Product | AVYRO AI',
  description: 'AVYRO AI is the growth and operations platform for vacation rental operators: acquire owners, understand every property, and run operations from one system.',
};

export default function ProductPage() {
  return <ProductContent />;
}
