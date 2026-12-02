import type { MetadataRoute } from 'next';

const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://avyropro.ai').replace(/\/$/, '');

// Public marketing and legal pages only. App screens sit behind sign-in and are left out.
const PAGES: Array<{ path: string; priority: number }> = [
  { path: '/welcome', priority: 1 },
  { path: '/product', priority: 0.9 },
  { path: '/how-it-works', priority: 0.9 },
  { path: '/plans', priority: 0.9 },
  { path: '/about', priority: 0.7 },
  { path: '/request-demo', priority: 0.8 },
  { path: '/prospect-finder/contact-sales', priority: 0.7 },
  { path: '/security', priority: 0.6 },
  { path: '/privacy-policy', priority: 0.3 },
  { path: '/terms-of-service', priority: 0.3 },
  { path: '/gdpr-data-processing', priority: 0.3 },
  { path: '/tcpa-compliance', priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PAGES.map(({ path, priority }) => ({ url: `${base}${path}`, lastModified, changeFrequency: 'monthly', priority }));
}
