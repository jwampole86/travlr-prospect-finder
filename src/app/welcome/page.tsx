import type { Metadata } from 'next';
import WelcomeContent from '@/app/welcome/components/WelcomeContent';
import { BRAND } from '@/config/brand';

export const metadata: Metadata = {
  title: `${BRAND.name} | ${BRAND.tagline}`,
  description: BRAND.tagline,
  openGraph: { title: BRAND.shareTitle, description: BRAND.shareDescription, images: [BRAND.ogImage] },
  twitter: { card: 'summary_large_image', title: BRAND.shareTitle, description: BRAND.shareDescription, images: [BRAND.ogImage.url] },
};

export default function WelcomePage() {
  return <WelcomeContent />;
}
