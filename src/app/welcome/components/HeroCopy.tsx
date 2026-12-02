'use client';

import Link from 'next/link';
import { PlayCircle } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { HERO_COPY, dualLang } from '@/lib/i18n/dualCopy';

/** The headline block of the welcome page, in the visitor's language. */
export function HeroText() {
  const { lang } = useLang();
  const c = HERO_COPY[dualLang(lang)];
  return (
    <>
      <h1 className="text-3xl sm:text-5xl font-bold text-foreground leading-tight tracking-tight">{c.headline[0]}<br className="hidden sm:block" /> {c.headline[1]}</h1>
      <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed">{c.sub}</p>
      <p className="mt-3 text-sm sm:text-base text-foreground/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
        {c.dual}{' '}
        <a href="#dual-analysis" className="font-medium text-primary hover:underline">{c.methodology}</a>.
      </p>
    </>
  );
}

export function HeroButtons() {
  const { lang, t } = useLang();
  const c = HERO_COPY[dualLang(lang)];
  return (
    <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-3">
      <Link href="/plans" className="px-6 py-3.5 min-h-[48px] text-center justify-center inline-flex items-center rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">
        {c.plans}
      </Link>
      <a href="#how-it-works" className="px-6 py-3.5 min-h-[48px] text-center justify-center inline-flex items-center gap-1.5 rounded-xl text-sm font-semibold border border-border hover:bg-muted transition-colors">
        <PlayCircle className="w-4 h-4" /> {c.how}
      </a>
      <Link href="/login" className="px-6 py-3.5 min-h-[48px] text-center justify-center inline-flex items-center rounded-xl text-sm font-semibold border border-border hover:bg-muted transition-colors">
        {t('common.signIn')}
      </Link>
    </div>
  );
}
