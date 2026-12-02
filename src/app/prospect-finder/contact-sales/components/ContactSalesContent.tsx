'use client';

import MarketingHeader from '@/app/prospect-finder/components/MarketingHeader';
import MarketingFooter from '@/app/prospect-finder/components/MarketingFooter';
import EnterpriseInquiryForm from '@/app/prospect-finder/components/EnterpriseInquiryForm';
import { useLang } from '@/contexts/LanguageContext';
import { PAGES_COPY } from '@/lib/i18n/pagesCopy';

export default function ContactSalesContent() {
  const { lang } = useLang();
  const c = PAGES_COPY[lang].sales;
  return (
    <div className="min-h-screen bg-background">
      <MarketingHeader />
      <section className="max-w-2xl mx-auto px-6 py-16">
        <div className="text-center mb-8">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide bg-foreground text-background mb-4">{c.badge}</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{c.h1}</h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{c.sub}</p>
        </div>
        <EnterpriseInquiryForm />
      </section>
      <MarketingFooter />
    </div>
  );
}
