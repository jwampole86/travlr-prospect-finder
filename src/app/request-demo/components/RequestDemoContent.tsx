'use client';

import MarketingHeader from '@/app/prospect-finder/components/MarketingHeader';
import MarketingFooter from '@/app/prospect-finder/components/MarketingFooter';
import EnterpriseInquiryForm from '@/app/prospect-finder/components/EnterpriseInquiryForm';
import { useLang } from '@/contexts/LanguageContext';
import { PAGES_COPY } from '@/lib/i18n/pagesCopy';

export default function RequestDemoContent() {
  const { lang } = useLang();
  const c = PAGES_COPY[lang].demo;
  return (
    <div className="min-h-screen bg-background">
      <MarketingHeader />
      <section className="max-w-2xl mx-auto px-6 py-16">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{c.h1}</h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{c.sub}</p>
        </div>
        <EnterpriseInquiryForm kind="demo" />
      </section>
      <MarketingFooter />
    </div>
  );
}
