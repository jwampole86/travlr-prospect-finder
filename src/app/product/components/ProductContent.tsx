'use client';

import Link from 'next/link';
import { Scale, Search, ShieldCheck, MessageSquare, Home, FileSignature, Map, Brain, ClipboardList, Bell, BarChart2, Users, Sparkles, Compass, Mic, MessageCircle } from 'lucide-react';
import MarketingHeader from '@/app/prospect-finder/components/MarketingHeader';
import MarketingFooter from '@/app/prospect-finder/components/MarketingFooter';
import { useLang } from '@/contexts/LanguageContext';
import { PAGES_COPY } from '@/lib/i18n/pagesCopy';

const PILLAR_ICONS = [
  { icon: Search, items: [Sparkles, ShieldCheck, MessageSquare, Home, Map] },
  { icon: Brain, items: [BarChart2, Scale, ClipboardList, Sparkles] },
  { icon: Users, items: [FileSignature, Home, Bell] },
  { icon: Sparkles, items: [MessageCircle, Compass, Search, ShieldCheck, Mic] },
];

export default function ProductContent() {
  const { lang } = useLang();
  const c = PAGES_COPY[lang].product;
  return (
    <div className="min-h-screen bg-background">
      <MarketingHeader />
      <section className="border-b border-border bg-muted/40">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 py-14 sm:py-20 text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-4">{c.kicker}</p>
          <h1 className="text-3xl sm:text-5xl font-bold text-foreground leading-tight tracking-tight">{c.h1}</h1>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">{c.sub}</p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
            <Link href="/request-demo" className="px-6 py-3.5 min-h-[48px] inline-flex items-center justify-center rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">{c.demo}</Link>
            <Link href="/how-it-works" className="px-6 py-3.5 min-h-[48px] inline-flex items-center justify-center rounded-xl text-sm font-semibold border border-border hover:bg-muted transition-colors">{c.how}</Link>
          </div>
        </div>
      </section>

      {c.pillars.map((p, pi) => {
        const PillarIcon = PILLAR_ICONS[pi].icon;
        return (
          <section key={pi} className="max-w-5xl mx-auto px-5 sm:px-6 py-12 border-b border-border last:border-0">
            <div className="flex items-start gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0"><PillarIcon className="w-5 h-5" /></div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">{p.name}</h2>
                <p className="text-sm sm:text-base text-muted-foreground mt-1">{p.tagline}</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {p.items.map((i, ii) => {
                const ItemIcon = PILLAR_ICONS[pi].items[ii];
                return (
                  <div key={ii} className="bg-card border border-border rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-2"><ItemIcon className="w-4 h-4 text-primary" /><h3 className="text-sm font-semibold text-foreground">{i.title}</h3></div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{i.body}</p>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-14 text-center">
        <h2 className="text-2xl font-bold text-foreground">{c.ctaTitle}</h2>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground">{c.ctaBody}</p>
        <Link href="/request-demo" className="mt-6 inline-flex px-6 py-3.5 min-h-[48px] items-center rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">{c.demo}</Link>
      </section>
      <MarketingFooter />
    </div>
  );
}
