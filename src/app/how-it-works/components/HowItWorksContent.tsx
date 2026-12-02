'use client';

import Link from 'next/link';
import { Search, FileSignature, Settings2, TrendingUp, Sparkles } from 'lucide-react';
import MarketingHeader from '@/app/prospect-finder/components/MarketingHeader';
import MarketingFooter from '@/app/prospect-finder/components/MarketingFooter';
import { useLang } from '@/contexts/LanguageContext';
import { PAGES_COPY } from '@/lib/i18n/pagesCopy';

const STEP_ICONS = [Search, FileSignature, Settings2, TrendingUp, Sparkles];

export default function HowItWorksContent() {
  const { lang } = useLang();
  const c = PAGES_COPY[lang].how;
  return (
    <div className="min-h-screen bg-background">
      <MarketingHeader />
      <section className="border-b border-border bg-muted/40">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 py-14 sm:py-20 text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-4">{c.kicker}</p>
          <h1 className="text-3xl sm:text-5xl font-bold text-foreground leading-tight tracking-tight">{c.h1}</h1>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">{c.sub}</p>
        </div>
      </section>
      <section className="max-w-4xl mx-auto px-5 sm:px-6 py-12 space-y-6">
        {c.steps.map((s, i) => {
          const Icon = STEP_ICONS[i];
          const isAsk = i === c.steps.length - 1;
          return (
            <div key={i} className="bg-card border border-border rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row gap-5">
              <div className="flex items-center sm:items-start gap-3 sm:w-44 shrink-0">
                <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><Icon className="w-5 h-5" /></div>
                <div><p className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">{isAsk ? c.anywhere : `${c.step} ${i + 1}`}</p><h2 className="text-xl font-bold text-foreground">{s.name}</h2></div>
              </div>
              <div>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{s.body}</p>
                <ul className="mt-4 space-y-1.5">
                  {s.points.map((p) => <li key={p} className="text-sm text-foreground flex gap-2"><span className="text-primary">•</span>{p}</li>)}
                </ul>
              </div>
            </div>
          );
        })}
      </section>
      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-12 text-center">
        <h2 className="text-2xl font-bold text-foreground">{c.ctaTitle}</h2>
        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
          <Link href="/request-demo" className="px-6 py-3.5 min-h-[48px] inline-flex items-center justify-center rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">{c.demo}</Link>
          <Link href="/product" className="px-6 py-3.5 min-h-[48px] inline-flex items-center justify-center rounded-xl text-sm font-semibold border border-border hover:bg-muted transition-colors">{c.explore}</Link>
        </div>
      </section>
      <MarketingFooter />
    </div>
  );
}
