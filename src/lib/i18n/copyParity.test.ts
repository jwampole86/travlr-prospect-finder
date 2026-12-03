import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { LANGUAGES } from './languages';
import { WELCOME_COPY } from './welcomeCopy';
import { SIM_COPY } from './simCopy';
import { PAGES_COPY, splitPlaceholders } from './pagesCopy';
import { DUAL_SECTION_COPY, HERO_COPY, PATH_NAMES } from './dualCopy';
import { FAQS, DUAL_ANALYSIS_FAQS } from '@/app/prospect-finder/components/PricingFaq';
import MarketingFooter from '@/app/prospect-finder/components/MarketingFooter';
import { PILLAR_ICONS } from '@/app/product/components/ProductContent';

/** Describes the shape of a value (keys, array lengths, types) so a translation cannot silently drop or add a field. */
function shape(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(shape);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'faq').map(([k, x]) => [k, shape(x)]));
  return typeof v;
}

const codes = LANGUAGES.map((l) => l.code);
const others = codes.filter((c) => c !== 'en');

describe('translation parity', () => {
  it.each(others)('%s has the same welcome copy shape as English', (c) => {
    expect(shape(WELCOME_COPY[c])).toEqual(shape(WELCOME_COPY.en));
  });
  it.each(others)('%s has the same simulation, hero, dual-section and path-name shape as English', (c) => {
    expect(shape(SIM_COPY[c])).toEqual(shape(SIM_COPY.en));
    expect(shape(HERO_COPY[c])).toEqual(shape(HERO_COPY.en));
    expect(shape(DUAL_SECTION_COPY[c])).toEqual(shape(DUAL_SECTION_COPY.en));
    expect(shape(PATH_NAMES[c])).toEqual(shape(PATH_NAMES.en));
  });
  it.each(others)('%s translates every FAQ question and answer', (c) => {
    for (const f of [...FAQS, ...DUAL_ANALYSIS_FAQS]) {
      const t = WELCOME_COPY[c].faq[f.q];
      expect(t, f.q).toBeTruthy();
      expect(t.q.length).toBeGreaterThan(3);
      expect(t.a.length).toBeGreaterThan(20);
    }
  });
  it.each(others)('%s does not leave translated strings identical to English for core labels', (c) => {
    expect(WELCOME_COPY[c].footer.rights).not.toBe(WELCOME_COPY.en.footer.rights);
    expect(HERO_COPY[c].headline[0]).not.toBe(HERO_COPY.en.headline[0]);
    expect(SIM_COPY[c].move).not.toBe(SIM_COPY.en.move);
  });
  it.each(others)('%s page copy has the same structure as English (icons are matched by position)', (c) => {
    expect(shape(PAGES_COPY[c])).toEqual(shape(PAGES_COPY.en));
    expect(PAGES_COPY[c].product.h1).not.toBe(PAGES_COPY.en.product.h1);
    expect(PAGES_COPY[c].form.thanksDemo('a@b.co')).toContain('a@b.co');
  });
  it.each(codes)('%s keeps the NAVEO link placeholders in the About copy', (c) => {
    expect(splitPlaceholders(PAGES_COPY[c].about.sub)).toEqual(expect.arrayContaining(['{stays}', '{homes}']));
    expect(splitPlaceholders(PAGES_COPY[c].about.staysP1)).toEqual(expect.arrayContaining(['{stays}', '{homes}']));
  });
  it.each(codes)('%s About copy has the four pillars, the three status groups and the four audiences', (c) => {
    const a = PAGES_COPY[c].about;
    expect(a.pillars).toHaveLength(4);
    expect(a.status).toHaveLength(3);
    expect(a.who).toHaveLength(4);
    expect(a.beliefs).toHaveLength(5);
    expect(a.dualPoints).toHaveLength(4);
    for (const text of [a.whatBody, a.dualBody, ...a.dualPoints, ...a.status.flatMap(g => g.items)]) expect(text.trim().length).toBeGreaterThan(4);
  });
  it.each(codes)('%s How it works copy has the steps, journey, lists and FAQ the page expects', (c) => {
    const h = PAGES_COPY[c].how;
    expect(h.steps).toHaveLength(5);
    for (const st of h.steps) { expect(st.control.length).toBeGreaterThan(4); expect(st.points.length).toBeGreaterThan(0); }
    expect(h.journey).toHaveLength(7);
    for (const j of h.journey) expect(Object.keys(h.actors)).toContain(j.who);
    expect(h.auto).toHaveLength(4);
    expect(h.people).toHaveLength(4);
    expect(h.faq).toHaveLength(4);
  });
  it.each(codes)('%s Product copy has an icon for every pillar and item, and its reused FAQ answers', (c) => {
    const pr = PAGES_COPY[c].product;
    expect(pr.pillars).toHaveLength(PILLAR_ICONS.length);
    pr.pillars.forEach((p, i) => expect(PILLAR_ICONS[i].items, `${c} pillar ${i + 1} (${p.name})`).toHaveLength(p.items.length));
    expect(pr.compliance).toHaveLength(6);
    expect(pr.roles).toHaveLength(3);
    for (const key of ['What is AVA?', 'Does AVYRO AI include homeowner data?', 'Is there an API?', 'How reliable are the estimates?']) {
      expect([...FAQS, ...DUAL_ANALYSIS_FAQS].some(f => f.q === key), key).toBe(true);
      if (c !== 'en') expect(WELCOME_COPY[c].faq[key], `${c}: ${key}`).toBeTruthy();
    }
  });
  it('renders the footer in English without a provider', () => {
    const html = renderToStaticMarkup(createElement(MarketingFooter));
    expect(html).toContain('All rights reserved.');
    expect(html).toContain('Request a demo');
  });
});
