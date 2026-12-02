'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import MarketingHeader from '@/app/prospect-finder/components/MarketingHeader';
import MarketingFooter from '@/app/prospect-finder/components/MarketingFooter';
import { useLang } from '@/contexts/LanguageContext';
import { PAGES_COPY, splitPlaceholders } from '@/lib/i18n/pagesCopy';

const LINK_CLASS = 'font-medium text-primary hover:underline';
const NODES: Record<string, ReactNode> = {
  '{stays}': <a key="stays" href="https://staynaveo.com/" className={LINK_CLASS} target="_blank" rel="noopener noreferrer">NAVEO Stays</a>,
  '{homes}': <a key="homes" href="https://naveohomes.com/" className={LINK_CLASS} target="_blank" rel="noopener noreferrer">NAVEO Homes</a>,
};
const withLinks = (text: string) => splitPlaceholders(text).map((part, i) => (NODES[part] ? <span key={i}>{NODES[part]}</span> : part));

export default function AboutContent() {
  const { lang } = useLang();
  const c = PAGES_COPY[lang].about;
  return (
    <div className="min-h-screen bg-background">
      <MarketingHeader />
      <section className="border-b border-border bg-muted/40">
        <div className="max-w-3xl mx-auto px-5 sm:px-6 py-14 sm:py-20 text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-4">{c.kicker}</p>
          <h1 className="text-3xl sm:text-5xl font-bold text-foreground leading-tight tracking-tight">{c.h1}</h1>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">{withLinks(c.sub)}</p>
        </div>
      </section>
      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-12 space-y-10">
        <div>
          <h2 className="text-xl font-bold text-foreground">{c.whatTitle}</h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">{c.whatBody}</p>
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">{c.stays}</h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">{withLinks(c.staysP1)}</p>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">{c.staysP2}</p>
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">{c.believeTitle}</h2>
          <ul className="mt-3 space-y-2 text-sm sm:text-base text-muted-foreground">
            {c.beliefs.map((b) => <li key={b} className="flex gap-2"><span className="text-primary">•</span>{b}</li>)}
          </ul>
        </div>
        <div className="text-center pt-2">
          <Link href="/request-demo" className="inline-flex px-6 py-3.5 min-h-[48px] items-center rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">{c.demo}</Link>
        </div>
      </section>
      <MarketingFooter />
    </div>
  );
}
