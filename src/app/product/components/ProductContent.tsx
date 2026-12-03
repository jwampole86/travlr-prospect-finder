'use client';

import Link from 'next/link';
import {
  Scale, Search, ShieldCheck, MessageSquare, Home, FileSignature, Map as MapIcon, Brain, ClipboardList, Bell, BarChart2, Users, Sparkles, Compass, Mic, MessageCircle,
  Gem, Database, UserCheck, Receipt, Camera, Activity, LayoutDashboard, Gauge, TrendingUp, ArrowRight, ChevronDown, type LucideIcon,
} from 'lucide-react';
import MarketingHeader from '@/app/prospect-finder/components/MarketingHeader';
import MarketingFooter from '@/app/prospect-finder/components/MarketingFooter';
import { FAQS, DUAL_ANALYSIS_FAQS } from '@/app/prospect-finder/components/PricingFaq';
import { useLang } from '@/contexts/LanguageContext';
import { PAGES_COPY } from '@/lib/i18n/pagesCopy';
import { WELCOME_COPY } from '@/lib/i18n/welcomeCopy';
import { DUAL_SECTION_COPY, PATH_NAMES } from '@/lib/i18n/dualCopy';
import type { DualPath } from '@/lib/dualAnalysis/pathRecommendation';

/** Icons are matched to the copy by position, so each list must have as many icons as the copy has items. */
export const PILLAR_ICONS: Array<{ icon: LucideIcon; items: LucideIcon[] }> = [
  { icon: Search, items: [Sparkles, ShieldCheck, MessageSquare, Home, MapIcon, Gem, Database] },
  { icon: Brain, items: [BarChart2, Scale, ClipboardList, Sparkles, UserCheck] },
  { icon: Users, items: [FileSignature, Home, Bell, Receipt, Camera] },
  { icon: Activity, items: [LayoutDashboard, Gauge, Activity, MessageCircle, TrendingUp, Brain] },
  { icon: Sparkles, items: [MessageCircle, Compass, Search, ShieldCheck, Mic] },
];

const PATH_ORDER: DualPath[] = ['sell_earn', 'rent_then_list', 'sell_only', 'investor_exit'];
const PATH_STYLE: Record<DualPath, string> = {
  sell_earn: 'border-success/40 bg-success/5', rent_then_list: 'border-primary/40 bg-primary/5', sell_only: 'border-border bg-muted/40', investor_exit: 'border-warning/40 bg-warning-bg',
};
const FAQ_KEYS = ['What is AVA?', 'Does AVYRO AI include homeowner data?', 'Is there an API?', 'How reliable are the estimates?'];
const FAQ_SOURCE = new Map([...FAQS, ...DUAL_ANALYSIS_FAQS].map((f) => [f.q, f]));

export default function ProductContent() {
  const { lang } = useLang();
  const c = PAGES_COPY[lang].product;
  const paths = DUAL_SECTION_COPY[lang];
  const names = PATH_NAMES[lang];
  const welcome = WELCOME_COPY[lang];
  const faqs = FAQ_KEYS.flatMap((key) => {
    const en = FAQ_SOURCE.get(key);
    const t = welcome.faq[key];
    return en ? [{ key, q: t?.q ?? en.q, a: t?.a ?? en.a }] : [];
  });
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
          <nav className="mt-7 flex flex-wrap justify-center gap-2" aria-label={c.kicker}>
            {c.pillars.map((p, i) => (
              <a key={i} href={`#pillar-${i + 1}`} className="px-3.5 py-2 min-h-[40px] inline-flex items-center rounded-full text-xs font-semibold border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">{p.name}</a>
            ))}
          </nav>
        </div>
      </section>

      {c.pillars.map((p, pi) => {
        const PillarIcon = PILLAR_ICONS[pi].icon;
        return (
          <section key={pi} id={`pillar-${pi + 1}`} className="scroll-mt-24 max-w-5xl mx-auto px-5 sm:px-6 py-12 border-b border-border last:border-0">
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

      <section className="max-w-5xl mx-auto px-5 sm:px-6 py-12 border-b border-border">
        <h2 className="text-2xl font-bold text-foreground">{c.dualTitle}</h2>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">{c.dualIntro}</p>
        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          {PATH_ORDER.map((path) => (
            <div key={path} className={`rounded-2xl border p-5 ${PATH_STYLE[path]}`}>
              <h3 className="text-base font-bold text-foreground">{names[path]}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{paths.pathWhen[path]}</p>
            </div>
          ))}
        </div>
        <Link href="/welcome#dual-analysis" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">{c.dualLink}<ArrowRight className="w-3.5 h-3.5" /></Link>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-6 py-12 border-b border-border">
        <h2 className="text-2xl font-bold text-foreground">{c.complianceTitle}</h2>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">{c.complianceIntro}</p>
        <ul className="mt-6 grid sm:grid-cols-2 gap-x-8 gap-y-3">
          {c.compliance.map((line) => (
            <li key={line} className="flex gap-2.5 text-sm text-foreground leading-relaxed"><ShieldCheck className="w-4 h-4 text-primary mt-0.5 shrink-0" />{line}</li>
          ))}
        </ul>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-6 py-12 border-b border-border">
        <h2 className="text-2xl font-bold text-foreground">{c.rolesTitle}</h2>
        <div className="mt-6 grid md:grid-cols-3 gap-4">
          {c.roles.map((r) => (
            <div key={r.title} className="bg-card border border-border rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-foreground">{r.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{r.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 sm:px-6 py-12 border-b border-border">
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-foreground">{c.accessTitle}</h2>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-3xl">{c.accessBody}</p>
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <Link href="/plans" className="px-5 py-3 min-h-[44px] inline-flex items-center justify-center rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">{c.plansLink}</Link>
            <Link href="/prospect-finder/contact-sales" className="px-5 py-3 min-h-[44px] inline-flex items-center justify-center rounded-xl text-sm font-semibold border border-border hover:bg-muted transition-colors">{c.salesLink}</Link>
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-12">
        <h2 className="text-2xl font-bold text-foreground text-center">{c.faqTitle}</h2>
        <div className="mt-5">
          {faqs.map((f) => (
            <details key={f.key} className="group border-b border-border">
              <summary className="flex items-center justify-between gap-4 py-4 min-h-[56px] cursor-pointer list-none text-sm sm:text-base font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                {f.q}<ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-4 pr-8 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-14 text-center border-t border-border">
        <h2 className="text-2xl font-bold text-foreground">{c.ctaTitle}</h2>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground">{c.ctaBody}</p>
        <Link href="/request-demo" className="mt-6 inline-flex px-6 py-3.5 min-h-[48px] items-center rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">{c.demo}</Link>
      </section>
      <MarketingFooter />
    </div>
  );
}
