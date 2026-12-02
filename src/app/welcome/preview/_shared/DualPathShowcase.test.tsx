import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import DualPathShowcase, { DEFAULT_STATE, PRESETS, simulate } from './DualPathShowcase';

describe('simulate', () => {
  const path = (id: string) => simulate(PRESETS.find(p => p.id === id)!.state).recommendation.path;

  it('gives each example the path it is meant to illustrate', () => {
    expect(path('sell-earn')).toBe('sell_earn');
    expect(path('hoa')).toBe('sell_only');
    expect(path('long')).toBe('rent_then_list');
    expect(path('operating')).toBe('investor_exit');
  });

  it('the thin-margin example is positive in the base case but flagged for review, with Sell only as the alternative', () => {
    const rec = simulate(PRESETS.find(p => p.id === 'thin')!.state);
    expect(rec.rental.netIncome).toBeGreaterThan(0);
    expect(rec.recommendation).toMatchObject({ confidence: 'needs_review', alternatePath: 'sell_only' });
    expect(rec.recommendation.flags).toContain('fragile_downside');
  });

  it('responds to the controls', () => {
    expect(simulate({ ...DEFAULT_STATE, needsFastSale: true }).recommendation.path).toBe('sell_only');
    expect(simulate({ ...DEFAULT_STATE, ready: false }).recommendation.path).toBe('sell_only');
    expect(simulate({ ...DEFAULT_STATE, occupancy: 25 }).rental.netIncome).toBeLessThan(simulate(DEFAULT_STATE).rental.netIncome!);
    expect(simulate({ ...DEFAULT_STATE, eligibility: 'not_eligible' }).rental.netIncome).toBeNull();
    expect(simulate({ ...DEFAULT_STATE, eligibility: 'conditional' }).recommendation.path).toBe('sell_earn');
  });

  it('never throws across the slider extremes', () => {
    for (const value of [400_000, 1_500_000]) for (const months of [1, 12]) for (const occupancy of [25, 90]) for (const eligibility of ['eligible', 'conditional', 'not_eligible'] as const) {
      expect(() => simulate({ ...DEFAULT_STATE, value, months, occupancy, eligibility })).not.toThrow();
    }
  });
});

describe('DualPathShowcase', () => {
  const html = renderToStaticMarkup(<DualPathShowcase />);
  it('renders the controls, both analyses, the suggested path and the sensitivity cases', () => {
    for (const text of ['Move the assumptions', 'Suggested path', 'Sell + Earn', 'Net proceeds', 'Net temporary income', 'How much the rental number moves', 'Lower bookings and rate', '$770,800']) expect(html).toContain(text);
    expect(html.match(/type="range"/g)?.length).toBe(6);
    for (const p of PRESETS) expect(html).toContain(p.label);
  });
  it('labels it a simulation on made-up numbers', () => {
    expect(html).toContain('made-up numbers');
  });
});
