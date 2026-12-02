import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import PricingFaq, { DUAL_ANALYSIS_FAQS, FAQS, groupFaqs } from './PricingFaq';

describe('PricingFaq groups', () => {
  const welcome = renderToStaticMarkup(<PricingFaq includeDualAnalysis />);
  const plans = renderToStaticMarkup(<PricingFaq defaultGroup="plans" />);

  it('shows topic tabs and only the first topic on the welcome page', () => {
    for (const label of ['About AVYRO AI', 'Dual analysis', 'Plans', 'Leads &amp; outreach', 'Enterprise &amp; API']) expect(welcome).toContain(label);
    expect(welcome).toContain('What is AVYRO AI?');
    expect(welcome).not.toContain('Can I change plans later?');
    expect(welcome).not.toContain('How does the dual analysis work?');
  });

  it('has no dual analysis tab outside the welcome page, and opens the plans topic on the plans page', () => {
    expect(plans).not.toContain('Dual analysis');
    expect(plans).toContain('Can I change plans later?');
    expect(plans).not.toContain('What is AVYRO AI?');
  });

  it('places every question in a named group, with no group longer than five', () => {
    const all = [...FAQS, ...DUAL_ANALYSIS_FAQS];
    const groups = groupFaqs(all, true);
    expect(groups.some((g) => g.id === 'more')).toBe(false);
    expect(groups.flatMap((g) => g.items.map((f) => f.q)).sort()).toEqual(all.map((f) => f.q).sort());
    expect(Math.max(...groups.map((g) => g.items.length))).toBeLessThanOrEqual(5);
  });

  it('puts a question it does not know in More instead of dropping it', () => {
    const groups = groupFaqs([...FAQS, { q: 'A new question?', a: 'a' }], false);
    expect(groups.at(-1)).toMatchObject({ id: 'more', items: [{ q: 'A new question?' }] });
  });
});
