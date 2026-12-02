'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Search, Brain, Users, Sparkles, ShieldCheck, ArrowRight, CheckCircle2, CircleDot, Compass } from 'lucide-react';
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

const PILLAR_ICONS = [Search, Brain, Users, Sparkles];
const STATUS_STYLE = [
  { icon: CheckCircle2, dot: 'text-emerald-700 dark:text-emerald-400', chip: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  { icon: CircleDot, dot: 'text-amber-700 dark:text-amber-400', chip: 'bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  { icon: Compass, dot: 'text-muted-foreground', chip: 'bg-muted text-muted-foreground' },
];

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

      <section className="max-w-3xl mx-auto px-5 sm:px-6 pt-12">
        <h2 className="text-xl font-bold text-foreground">{c.whatTitle}</h2>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">{c.whatBody}</p>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-6 pt-12">
        <h2 className="text-xl font-bold text-foreground text-center sm:text-left">{c.pillarsTitle}</h2>
        <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {c.pillars.map((p, i) => {
            const Icon = PILLAR_ICONS[i];
            return (
              <div key={p.title} className="bg-card border border-border rounded-2xl p-5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3"><Icon className="w-4 h-4" /></div>
                <h3 className="text-sm font-semibold text-foreground">{p.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{p.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 sm:px-6 pt-12">
        <h2 className="text-xl font-bold text-foreground">{c.stays}</h2>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">{withLinks(c.staysP1)}</p>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">{c.staysP2}</p>
      </section>

      <section className="max-w-3xl mx-auto px-5 sm:px-6 pt-12">
        <h2 className="text-xl font-bold text-foreground">{c.dualTitle}</h2>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">{c.dualBody}</p>
        <ul className="mt-4 space-y-2.5">
          {c.dualPoints.map((p) => (
            <li key={p} className="flex gap-2.5 text-sm sm:text-base text-foreground leading-relaxed"><ShieldCheck className="w-4 h-4 text-primary mt-1 shrink-0" />{p}</li>
          ))}
        </ul>
        <Link href="/welcome#dual-analysis" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">{c.dualLink}<ArrowRight className="w-3.5 h-3.5" /></Link>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-6 pt-12">
        <h2 className="text-xl font-bold text-foreground text-center sm:text-left">{c.believeTitle}</h2>
        <div className="mt-5 grid sm:grid-cols-2 gap-4">
          {c.beliefs.map((b) => (
            <div key={b.title} className="bg-card border border-border rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-foreground">{b.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{b.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-6 pt-12">
        <h2 className="text-xl font-bold text-foreground text-center sm:text-left">{c.statusTitle}</h2>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground text-center sm:text-left">{c.statusIntro}</p>
        <div className="mt-5 grid md:grid-cols-3 gap-4">
          {c.status.map((group, gi) => {
            const style = STATUS_STYLE[gi];
            return (
              <div key={group.label} className="bg-card border border-border rounded-2xl p-5">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${style.chip}`}><style.icon className="w-3 h-3" />{group.label}</span>
                <ul className="mt-3 space-y-2">
                  {group.items.map((item) => <li key={item} className="flex gap-2 text-sm text-foreground leading-relaxed"><span className={style.dot}>•</span>{item}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-6 pt-12">
        <h2 className="text-xl font-bold text-foreground text-center sm:text-left">{c.whoTitle}</h2>
        <div className="mt-5 grid sm:grid-cols-2 gap-4">
          {c.who.map((w) => (
            <div key={w.title} className="bg-card border border-border rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-foreground">{w.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{w.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-14 text-center">
        <h2 className="text-2xl font-bold text-foreground">{c.ctaTitle}</h2>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground">{c.ctaBody}</p>
        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
          <Link href="/request-demo" className="px-6 py-3.5 min-h-[48px] inline-flex items-center justify-center rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">{c.demo}</Link>
          <Link href="/prospect-finder/contact-sales" className="px-6 py-3.5 min-h-[48px] inline-flex items-center justify-center rounded-xl text-sm font-semibold border border-border hover:bg-muted transition-colors">{c.sales}</Link>
          <Link href="/security" className="px-6 py-3.5 min-h-[48px] inline-flex items-center justify-center rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">{c.security}</Link>
        </div>
      </section>
      <MarketingFooter />
    </div>
  );
}
