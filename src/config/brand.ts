/**
 * Centralized AVYRO AI product brand configuration.
 * AVYRO AI is the SaaS platform; NAVEO Stays is a customer organization using it.
 * Import from here instead of hard-coding brand strings across components.
 */

export const BRAND = {
  name: 'AVYRO AI',
  legalProductName: 'AVYRO AI',
  tagline: 'The Operating System for Property Acquisition and Management.',
  // Link-preview (Open Graph / Twitter) text: says what the product does, not just its name.
  shareTitle: 'AVYRO AI: Property Acquisition & Management Platform',
  shareDescription: 'Find high-value homeowners, compare a sale against a temporary rental for each property, and run outreach, pipeline and follow-up in one system.',
  shortTagline: 'Growth & Operations Intelligence',
  description: 'Find high-value homeowners, match them to management, sale, or both, and run the workflows that follow.',
  valueProposition: 'Find more high-value homeowners and turn them into management contracts.',
  logo: '/brand/avyro-logo.png',
  logoMark: '/brand/avyro-icon.png',
  // Static 1200x630 link-preview image; referenced explicitly because pages that set openGraph drop inherited images.
  ogImage: { url: '/brand/avyro-og.png', width: 1200, height: 630, alt: 'AVYRO AI' },
  favicon: '/favicon.ico',
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://avyropro.ai',
  supportEmail: 'support@avyropro.ai',
} as const;

export const BRAND_COLORS = {
  midnight: '#050A16',
  deepNavy: '#071A38',
  avyroBlue: '#087BFF',
  electricBlue: '#169CFF',
  iceBlue: '#EAF6FF',
  softBackground: '#F3F8FD',
  white: '#FFFFFF',
  darkText: '#101827',
  mutedText: '#53657A',
} as const;
