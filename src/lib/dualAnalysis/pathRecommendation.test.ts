import { describe, expect, it } from 'vitest';
import { applyOverride, buildSensitivity, recommendPath, rentalNet, type PathInput, type RentalAssumptions } from './pathRecommendation';

const rental: RentalAssumptions = { occupancy: 0.62, adr: 285, windowDays: 120, expenseRatio: 0.44 };
const base: PathInput = { eligibility: 'eligible', rental, saleTimelineMonths: 4, propertyReady: true };

describe('rentalNet and sensitivity', () => {
  it('computes net after operating costs and setup', () => {
    expect(rentalNet(rental)).toBeCloseTo(21204 * 0.56, 2);
    expect(rentalNet({ ...rental, setupCost: 1000 })).toBeCloseTo(21204 * 0.56 - 1000, 2);
  });

  it('applies the short-window occupancy haircut under 60 days', () => {
    const short = { ...rental, windowDays: 45 };
    expect(rentalNet(short)).toBeCloseTo(0.57 * 45 * 285 * 0.56, 2);
  });

  it('builds the four stress cases plus upside', () => {
    const s = buildSensitivity(rental);
    expect(s.conservative).toBeLessThan(s.base);
    expect(s.expenseStress).toBeLessThan(s.base);
    expect(s.shortWindow).toBeLessThan(s.base);
    expect(s.upside).toBeGreaterThan(s.base);
    expect(buildSensitivity({ ...rental, windowDays: 30 }).shortWindow).toBeNull();
  });
});

describe('recommendPath', () => {
  it('recommends sell + earn for an eligible, ready, net-positive short window', () => {
    const r = recommendPath(base);
    expect(r.path).toBe('sell_earn');
    expect(r.confidence).toBe('high');
    expect(r.rulesFired).toContain('sell_earn');
    expect(r.rationale).toMatch(/^Sell \+ Earn/);
  });

  it('sells only when not eligible and ignores any rental figures', () => {
    const r = recommendPath({ ...base, eligibility: 'not_eligible' });
    expect(r.path).toBe('sell_only');
    expect(r.confidence).toBe('high');
    expect(r.sensitivity).toBeNull();
  });

  it('sells only when base net is zero or negative', () => {
    const r = recommendPath({ ...base, rental: { ...rental, occupancy: 0.1, setupCost: 5000 } });
    expect(r.path).toBe('sell_only');
    expect(r.rationale).toMatch(/\$0 or less/);
  });

  it.each([{ needsUnencumberedSale: true }, { prefersFastestSale: true }])('sells only for owner signal %o', (owner) => {
    expect(recommendPath({ ...base, owner }).path).toBe('sell_only');
  });

  it('sells only when showings cannot be coordinated, unless a pre-listing window covers a long timeline', () => {
    expect(recommendPath({ ...base, canCoordinateShowings: false }).path).toBe('sell_only');
    const r = recommendPath({ ...base, canCoordinateShowings: false, saleTimelineMonths: 9, preListingWindow: true });
    expect(r.path).toBe('rent_then_list');
  });

  it('recommends rent while preparing to list on a long timeline with a pre-listing window', () => {
    const r = recommendPath({ ...base, saleTimelineMonths: 9, preListingWindow: true });
    expect(r.path).toBe('rent_then_list');
  });

  it('does not recommend a rental path on a long timeline without a pre-listing window', () => {
    const r = recommendPath({ ...base, saleTimelineMonths: 9 });
    expect(r.path).toBe('sell_only');
    expect(r.rulesFired).toContain('sell_only:fallback');
    expect(r.confidence).toBe('medium');
  });

  it('requires an operationally ready property', () => {
    expect(recommendPath({ ...base, propertyReady: false }).path).toBe('sell_only');
  });

  describe('conditional eligibility', () => {
    it('needs review until a human note explains the condition', () => {
      const r = recommendPath({ ...base, eligibility: 'conditional', conditionalPathIsShort: true });
      expect(r.path).toBe('sell_earn');
      expect(r.confidence).toBe('needs_review');
      expect(r.flags).toContain('conditional_note_required');
    });

    it('is medium confidence once the note is present', () => {
      const r = recommendPath({ ...base, eligibility: 'conditional', conditionalPathIsShort: true, conditionNote: 'HOA vote on 1/15' });
      expect(r.confidence).toBe('medium');
    });

    it('does not recommend sell + earn when the path to eligibility is not short', () => {
      const r = recommendPath({ ...base, eligibility: 'conditional', conditionNote: 'permit pending' });
      expect(r.path).toBe('sell_only');
    });
  });

  describe('investor exit and tie-breakers', () => {
    const trailing = { months: 12, netIncome: 30000 };

    it('defaults to sell + earn when investor conditions are also met, keeping investor exit as the alternate', () => {
      const r = recommendPath({ ...base, trailing: { months: 8, netIncome: 12000 } });
      expect(r.path).toBe('sell_earn');
      expect(r.alternatePath).toBe('investor_exit');
      expect(r.rulesFired).toContain('tiebreak:sell_earn_over_investor_exit');
    });

    it('prefers investor exit when the owner signals an investor buyer', () => {
      const r = recommendPath({ ...base, owner: { investorBuyerPreference: true } });
      expect(r.path).toBe('investor_exit');
      expect(r.alternatePath).toBe('sell_earn');
    });

    it('prefers investor exit with strong trailing income', () => {
      expect(recommendPath({ ...base, trailing }).path).toBe('investor_exit');
    });

    it('requires full disclosure for an investor exit', () => {
      const r = recommendPath({ ...base, trailing, fullDisclosureAvailable: false });
      expect(r.path).toBe('sell_earn');
    });

    it('can recommend investor exit when no rental analysis exists but trailing income does', () => {
      const r = recommendPath({ ...base, rental: null, trailing });
      expect(r.path).toBe('investor_exit');
      expect(r.flags).toContain('rental_analysis_missing');
      expect(r.confidence).toBe('needs_review');
    });

    it('never recommends investor exit for a not-eligible property', () => {
      expect(recommendPath({ ...base, eligibility: 'not_eligible', trailing }).path).toBe('sell_only');
    });
  });

  describe('sensitivity flags', () => {
    it('flags a base-positive case that turns negative under a downside', () => {
      const thin: RentalAssumptions = { occupancy: 0.5, adr: 200, windowDays: 120, expenseRatio: 0.5, setupCost: 4500 };
      const r = recommendPath({ ...base, rental: thin });
      expect(rentalNet(thin)).toBeGreaterThan(0);
      expect(r.flags).toContain('fragile_downside');
      expect(r.confidence).toBe('needs_review');
      expect(r.alternatePath).toBe('sell_only');
    });

    it('leans toward selling when even the upside is marginal', () => {
      const weak: RentalAssumptions = { occupancy: 0.5, adr: 150, windowDays: 120, expenseRatio: 0.5, setupCost: 3900 };
      const s = buildSensitivity(weak);
      expect(s.base).toBeGreaterThan(0);
      expect(s.upside).toBeLessThan(2000);
      const r = recommendPath({ ...base, rental: weak });
      expect(r.path).toBe('sell_only');
      expect(r.alternatePath).toBe('sell_earn');
      expect(r.confidence).toBe('needs_review');
    });

    it('notes the automatic haircut for windows under 60 days without forcing review', () => {
      const r = recommendPath({ ...base, rental: { ...rental, windowDays: 50 }, saleTimelineMonths: 2 });
      expect(r.path).toBe('sell_earn');
      expect(r.flags).toEqual(['short_window_haircut']);
      expect(r.confidence).toBe('high');
    });
  });

  it('treats an incomplete rental analysis as sell only for review', () => {
    const r = recommendPath({ ...base, rental: undefined });
    expect(r.path).toBe('sell_only');
    expect(r.confidence).toBe('needs_review');
  });

  it('rejects non-finite rental inputs as an incomplete analysis', () => {
    const r = recommendPath({ ...base, rental: { ...rental, adr: Number.NaN } });
    expect(r.flags).toContain('rental_analysis_missing');
  });
});

describe('applyOverride', () => {
  it('keeps the suggestion and records the reviewer, reason and time', () => {
    const rec = recommendPath(base);
    const out = applyOverride(rec, { path: 'sell_only', reason: 'Owner wants a clean listing', reviewer: 'agent@avyropro.ai' });
    expect(out.path).toBe('sell_earn');
    expect(out.finalPath).toBe('sell_only');
    expect(out.override.at).toMatch(/^\d{4}-/);
  });

  it('requires a reason and reviewer', () => {
    const rec = recommendPath(base);
    expect(() => applyOverride(rec, { path: 'sell_only', reason: ' ', reviewer: 'a' })).toThrow();
    expect(() => applyOverride(rec, { path: 'sell_only', reason: 'x', reviewer: '' })).toThrow();
  });
});
