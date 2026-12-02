import React from 'react';
import type { Metadata, Viewport } from 'next';
import '../styles/tailwind.css';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/contexts/AuthContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { PortfolioProvider } from '@/contexts/PortfolioContext';
import MixpanelProvider from '@/components/MixpanelProvider';
import RealtimeProvider from '@/components/RealtimeProvider';
import ThemeWrapper from '@/components/ThemeWrapper';
import { LanguageProvider } from '@/contexts/LanguageContext';
import AvaMount from '@/components/ava/AvaMount';
import { BRAND } from '@/config/brand';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://avyropro.ai'),
  title: `${BRAND.name} | ${BRAND.tagline}`,
  description: BRAND.tagline,
  openGraph: {
    title: BRAND.shareTitle,
    description: BRAND.shareDescription,
    images: [BRAND.ogImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: BRAND.shareTitle,
    description: BRAND.shareDescription,
    images: [BRAND.ogImage.url],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Inline script to apply theme class before first paint — prevents flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=localStorage.getItem('theme_preference')||'system';var d=p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`,
          }}
        />
</head>
      <body>
        <LanguageProvider>
        <AuthProvider>
          <NotificationProvider>
            <PortfolioProvider>
              <MixpanelProvider>
                <RealtimeProvider>
                  <ThemeWrapper>
                    {children}
                    <AvaMount />
                  </ThemeWrapper>
                </RealtimeProvider>
              </MixpanelProvider>
            </PortfolioProvider>
          </NotificationProvider>
        </AuthProvider>
        </LanguageProvider>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              fontFamily: 'var(--font-sans)',
              fontSize: '14px',
            },
          }}
        />
</body>
    </html>
  );
}