'use client';

import Link from 'next/link';
import { Search, FileSignature, Settings2, TrendingUp, Sparkles, ShieldCheck, Zap, Hand, ChevronDown } from 'lucide-react';
import MarketingHeader from '@/app/prospect-finder/components/MarketingHeader';
import MarketingFooter from '@/app/prospect-finder/components/MarketingFooter';
import { useLang } from '@/contexts/LanguageContext';
import { PAGES_COPY } from '@/lib/i18n/pagesCopy';

const STEP_ICONS = [Search, FileSignature, Settings2, TrendingUp, Sparkles];
const ACTOR_STYLE: Record<'avyro' | 'team' | 'together' | 'owner', string> = {
  avyro: 'bg-primary/10 text-primary',
  team: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  together: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  owner: 'bg-muted text-muted-foreground',
};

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
          <nav className="mt-7 flex flex-wrap justify-center gap-2" aria-label={c.kicker}>
            {c.steps.map((s, i) => (
              <a key={i} href={`#step-${i + 1}`} className="px-3.5 py-2 min-h-[40px] inline-flex items-center rounded-full text-xs font-semibold border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">{s.name}</a>
            ))}
          </nav>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-5 sm:px-6 py-12 space-y-6">
        {c.steps.map((s, i) => {
          const Icon = STEP_ICONS[i];
          const isAsk = i === c.steps.length - 1;
          return (
            <div key={i} id={`step-${i + 1}`} className="scroll-mt-24 bg-card border border-border rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row gap-5">
              <div className="flex items-center sm:items-start gap-3 sm:w-44 shrink-0">
                <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><Icon className="w-5 h-5" /></div>
                <div><p className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">{isAsk ? c.anywhere : `${c.step} ${i + 1}`}</p><h2 className="text-xl font-bold text-foreground">{s.name}</h2></div>
              </div>
              <div className="min-w-0">
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{s.body}</p>
                <ul className="mt-4 space-y-1.5">
                  {s.points.map((p) => <li key={p} className="text-sm text-foreground flex gap-2"><span className="text-primary">•</span>{p}</li>)}
                </ul>
                <p className="mt-4 flex gap-2 rounded-xl bg-muted/50 px-3.5 py-2.5 text-sm text-muted-foreground leading-relaxed">
                  <Hand className="w-4 h-4 mt-0.5 shrink-0 text-primary" /><span><span className="font-semibold text-foreground">{c.controlLabel}: </span>{s.control}</span>
                </p>
              </div>
            </div>
          );
        })}
      </section>

      <section className="max-w-4xl mx-auto px-5 sm:px-6 pb-12">
        <h2 className="text-2xl font-bold text-foreground text-center">{c.journeyTitle}</h2>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground text-center max-w-2xl mx-auto">{c.journeyIntro}</p>
        <ol className="mt-8 space-y-3">
          {c.journey.map((j, i) => (
            <li key={j.title} className="flex gap-3 sm:gap-4">
              <div className="flex flex-col items-center">
                <span className="w-8 h-8 rounded-full bg-foreground text-background text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                {i < c.journey.length - 1 && <span className="w-px flex-1 bg-border mt-1" />}
              </div>
              <div className="flex-1 min-w-0 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm sm:text-base font-semibold text-foreground">{j.title}</h3>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${ACTOR_STYLE[j.who]}`}>{c.actors[j.who]}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{j.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="max-w-4xl mx-auto px-5 sm:px-6 pb-12">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-foreground"><Zap className="w-4 h-4 text-primary" />{c.autoTitle}</h2>
            <ul className="mt-3 space-y-2">{c.auto.map((a) => <li key={a} className="flex gap-2 text-sm text-foreground leading-relaxed"><span className="text-primary">•</span>{a}</li>)}</ul>
          </div>
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-foreground"><ShieldCheck className="w-4 h-4 text-primary" />{c.peopleTitle}</h2>
            <ul className="mt-3 space-y-2">{c.people.map((a) => <li key={a} className="flex gap-2 text-sm text-foreground leading-relaxed"><span className="text-primary">•</span>{a}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 sm:px-6 pb-4">
        <h2 className="text-2xl font-bold text-foreground text-center">{c.faqTitle}</h2>
        <div className="mt-5">
          {c.faq.map((f) => (
            <details key={f.q} className="group border-b border-border">
              <summary className="flex items-center justify-between gap-4 py-4 min-h-[56px] cursor-pointer list-none text-sm sm:text-base font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                {f.q}<ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-4 pr-8 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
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
