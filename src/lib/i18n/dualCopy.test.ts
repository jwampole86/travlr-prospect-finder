import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { DUAL_SECTION_COPY, HERO_COPY, PATH_NAMES, dualLang } from './dualCopy';
import DualAnalysisSection from '@/app/welcome/components/DualAnalysisSection';

const shape = (v: unknown): unknown => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v);

describe('dual-path copy', () => {
  it('Spanish has every entry English has, with the same shape', () => {
    expect(shape(DUAL_SECTION_COPY.es)).toEqual(shape(DUAL_SECTION_COPY.en));
    expect(shape(HERO_COPY.es)).toEqual(shape(HERO_COPY.en));
    expect(Object.keys(PATH_NAMES.es)).toEqual(Object.keys(PATH_NAMES.en));
  });

  it('uses the agreed terminology', () => {
    expect(PATH_NAMES.es).toEqual({ sell_only: 'Venta únicamente', sell_earn: 'Venta + Ingresos temporales', rent_then_list: 'Alquilar mientras se prepara la venta', investor_exit: 'Salida de inversor' });
    expect(DUAL_SECTION_COPY.es.kicker).toBe('Análisis dual transparente');
    expect(DUAL_SECTION_COPY.es.sensCols).toContain('Ocupación');
  });

  it('has no empty strings and no English left in the Spanish scenario names', () => {
    const walk = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(walk) : v && typeof v === 'object' ? Object.values(v).flatMap(walk) : []);
    expect(walk(DUAL_SECTION_COPY.es).every(s => s.trim().length > 0)).toBe(true);
    expect(Object.values(DUAL_SECTION_COPY.es.scenarios)).not.toContain('Lower occupancy');
  });

  it('keeps the numbers identical in both languages', () => {
    expect(DUAL_SECTION_COPY.en.examplesNote(6, 4, 120)).toContain('6%');
    expect(DUAL_SECTION_COPY.es.examplesNote(6, 4, 120)).toContain('6%');
    expect(DUAL_SECTION_COPY.es.sensIntro(27)).toContain('27%');
  });

  it('falls back to English for languages without a translation', () => {
    expect(dualLang('fr')).toBe('en');
    expect(dualLang('zh')).toBe('en');
    expect(dualLang('es')).toBe('es');
  });
});

describe('DualAnalysisSection', () => {
  it('renders in English outside a language provider, with the real figures', () => {
    const html = renderToStaticMarkup(createElement(DualAnalysisSection));
    expect(html).toContain('Transparent Dual Analysis');
    expect(html).toContain('$770,800');
    expect(html).toContain('$11,863');
    expect(html).toContain('Sell + Earn');
  });
});
