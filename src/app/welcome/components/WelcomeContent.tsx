'use client';

import Link from 'next/link';
import { Search, Database, TrendingUp, Users, Zap, Brain, BarChart2, Home, ArrowRight, CheckCircle2, ShieldCheck, Sparkles, MessageCircle, Compass, Mic } from 'lucide-react';
import MarketingHeader from '@/app/prospect-finder/components/MarketingHeader';
import MarketingFooter from '@/app/prospect-finder/components/MarketingFooter';
import PricingFaq from '@/app/prospect-finder/components/PricingFaq';
import ProductShowcase from '@/app/welcome/components/ProductShowcase';
import DualAnalysisSection from '@/app/welcome/components/DualAnalysisSection';
import { HeroText, HeroButtons } from '@/app/welcome/components/HeroCopy';
import { useLang } from '@/contexts/LanguageContext';
import { MODULE_NAMES, WELCOME_COPY } from '@/lib/i18n/welcomeCopy';

const MODULE_ICONS = [Sparkles, Search, Database, Users, Zap, Home, TrendingUp, Brain, BarChart2];
const AVA_ICONS = [MessageCircle, Compass, CheckCircle2, Mic];

/** The whole welcome page body in the visitor's language. Product illustrations use made-up sample data and stay in English. */
export default function WelcomeContent() {
  const { lang, t } = useLang();
  const c = WELCOME_COPY[lang];
  return (
    <div className="min-h-screen bg-background overflow-x-clip">
      <MarketingHeader />

      {/* Hero */}
      <section className="relative overflow-clip border-b border-border bg-[linear-gradient(135deg,hsl(var(--background))_0%,hsl(var(--muted))_58%,hsl(var(--background))_100%)]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-6 pt-14 sm:pt-16 pb-12">
          <div className="grid lg:grid-cols-[0.78fr_1.22fr] gap-8 xl:gap-10 items-center">
            <div className="min-w-0 text-center lg:text-left">
              <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-4">AVYRO AI</p>
              <HeroText />
              <p className="mt-3 text-sm text-muted-foreground max-w-2xl mx-auto lg:mx-0">
                {c.powers}{' '}
                <a href="https://naveohomes.com/" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">NAVEO Homes</a>
                {' '}{c.and}{' '}
                <a href="https://staynaveo.com/" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">NAVEO Stays</a>.
              </p>
              <HeroButtons />
              <div className="mt-6 flex flex-wrap justify-center lg:justify-start gap-2">
                {c.proofPoints.map((point) => (
                  <span key={point} className="max-w-full text-center text-[11px] font-medium px-3 py-1.5 rounded-full bg-muted text-muted-foreground border border-border leading-snug">{point}</span>
                ))}
              </div>
            </div>
            <div className="min-w-0 lg:-mr-8 xl:-mr-14">
              <ProductShowcase presentation="hero" />
            </div>
          </div>
        </div>
      </section>

      {/* Proof in the product */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-12">
        <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-6 items-start">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase mb-3">{c.proofKicker}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{c.proofTitle}</h2>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{c.proofIntro}</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {c.fieldProof.map((proof) => (
              <article key={proof.label} className="bg-card border border-border rounded-2xl p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">{proof.label}</p>
                <p className="mt-2 text-xl font-bold text-foreground leading-tight">{proof.stat}</p>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{proof.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Product Showcase */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{c.oneTitle}</h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">{c.oneIntro}</p>
        </div>
        <ProductShowcase />
      </section>

      {/* Meet AVA */}
      <section id="ava" className="max-w-6xl mx-auto px-5 sm:px-6 pb-16">
        <div className="bg-card border border-border rounded-3xl p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase mb-3">{c.avaKicker}</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{c.avaTitle}</h2>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">{c.avaIntro}</p>
          </div>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {c.avaCards.map(({ title, body }, i) => {
              const Icon = AVA_ICONS[i];
              return (
                <div key={title} className="rounded-2xl border border-border bg-background p-5">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3"><Icon className="w-4 h-4 text-primary" /></div>
                  <h3 className="text-sm font-bold text-foreground">{title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{body}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-xs text-muted-foreground">{c.avaNote}</p>
        </div>
      </section>

      {/* Platform Workflow */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{c.flowTitle}</h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">{c.flowIntro}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {c.flowSteps.map((s, i) => (
            <div key={s.step} className="bg-card border border-border rounded-xl p-4 text-center flex flex-col items-center gap-1.5 last:col-span-2 sm:last:col-span-1">
              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              <p className="text-xs font-bold text-foreground uppercase tracking-wide">{s.step}</p>
              <p className="text-[11px] text-muted-foreground leading-snug">{s.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted-foreground text-center max-w-2xl mx-auto leading-relaxed">{c.flowFoot}</p>
      </section>

      {/* Talent Workflow */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{c.talentTitle}</h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">{c.talentIntro}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {c.talentSteps.map((s, i) => (
            <div key={s} className="bg-card border border-border rounded-xl p-4 text-center flex flex-col items-center gap-1.5">
              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              <p className="text-xs font-bold text-foreground uppercase tracking-wide leading-snug">{s}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {c.talentCaps.map((cap) => (
            <span key={cap} className="text-xs font-medium px-3 py-1.5 rounded-full bg-muted text-muted-foreground">{cap}</span>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{c.insideTitle}</h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">{c.insideIntro}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {c.modules.map((m, i) => {
            const Icon = MODULE_ICONS[i];
            return (
              <div key={MODULE_NAMES[i]} className="bg-card border border-border rounded-2xl p-6 hover:border-primary/40 hover:shadow-md transition-all">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-sm font-bold text-foreground mb-1.5">{c.moduleTitle.replace('{name}', MODULE_NAMES[i])}</h3>
                <p className="text-xs font-semibold text-primary mb-2">{m.outcome}</p>
                <p className="text-sm text-muted-foreground leading-relaxed mb-3">{m.body}</p>
                <ul className="space-y-1.5">
                  {m.points.map((point) => (
                    <li key={point} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <CheckCircle2 className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Who it's for */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{c.whoTitle}</h2>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {c.who.map((label) => (
            <span key={label} className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium bg-muted text-foreground border border-border text-center">{label}</span>
          ))}
        </div>
      </section>

      {/* Why AVYRO AI */}
      <section className="max-w-4xl mx-auto px-5 sm:px-6 pb-16">
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-10">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-5 text-center">{c.whyTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {c.why.map((point) => (
              <div key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-foreground">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <DualAnalysisSection />

      {/* Responsible Data & Compliance */}
      <section className="max-w-4xl mx-auto px-5 sm:px-6 pb-16">
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-10">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">{c.complianceTitle}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {c.compliance.map((point) => (
              <div key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-foreground">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{c.faqTitle}</h2>
        </div>
        <PricingFaq includeDualAnalysis />
      </section>

      {/* CTA banner */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 pb-20">
        <div className="rounded-3xl bg-foreground text-background p-6 sm:p-12 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold">{c.ctaTitle}</h2>
          <p className="mt-3 text-sm sm:text-base text-background/75 max-w-xl mx-auto">{c.ctaBody}</p>
          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <Link href="/plans" className="px-6 py-3.5 min-h-[48px] justify-center rounded-xl text-sm font-semibold bg-background text-foreground hover:opacity-90 transition-opacity flex items-center gap-1.5">
              {c.viewPlans} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/login" className="px-6 py-3.5 min-h-[48px] flex items-center justify-center rounded-xl text-sm font-semibold border border-background/30 hover:bg-background/10 transition-colors">
              {t('common.signIn')}
            </Link>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
