'use client';

import Link from 'next/link';
import { useLang } from '@/contexts/LanguageContext';
import { WELCOME_COPY } from '@/lib/i18n/welcomeCopy';

export default function MarketingFooter() {
  const { lang } = useLang();
  const f = WELCOME_COPY[lang].footer;
  return (
    <footer className="border-t border-border py-8 sm:py-10 mt-16 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground text-center sm:text-left">
        <p>&copy; {new Date().getFullYear()} AVYRO AI. {f.rights}</p>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <Link href="/product" className="py-2 hover:text-foreground transition-colors">{f.product}</Link>
          <Link href="/how-it-works" className="py-2 hover:text-foreground transition-colors">{f.how}</Link>
          <Link href="/about" className="py-2 hover:text-foreground transition-colors">{f.about}</Link>
          <Link href="/plans" className="py-2 hover:text-foreground transition-colors">{f.pricing}</Link>
          <Link href="/request-demo" className="py-2 hover:text-foreground transition-colors">{f.demo}</Link>
          <Link href="/prospect-finder/contact-sales" className="py-2 hover:text-foreground transition-colors">{f.contact}</Link>
          <Link href="/privacy-policy" className="py-2 hover:text-foreground transition-colors">{f.privacy}</Link>
          <Link href="/terms-of-service" className="py-2 hover:text-foreground transition-colors">{f.terms}</Link>
          <Link href="/security" className="py-2 hover:text-foreground transition-colors">{f.security}</Link>
          <Link href="/system-health" className="py-2 hover:text-foreground transition-colors">{f.status}</Link>
          <Link href="/login" className="py-2 hover:text-foreground transition-colors">{f.signIn}</Link>
          <a href="https://naveohomes.com/" target="_blank" rel="noopener noreferrer" className="py-2 hover:text-foreground transition-colors">NAVEO Homes</a>
          <a href="https://staynaveo.com/" target="_blank" rel="noopener noreferrer" className="py-2 hover:text-foreground transition-colors">NAVEO Stays</a>
        </div>
      </div>
    </footer>
  );
}
