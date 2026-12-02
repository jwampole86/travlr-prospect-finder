import { describe, expect, it } from 'vitest';
import { ASSUMED_COST_RATIO, INCOME_BANDS, assessIncome, bandFor, matchEstimate, toTrailing, type IncomeHistory } from './incomeHistory';
import { recommendPath } from './pathRecommendation';
import { sellEarnInput } from './testFixtures';

const hist = (over: Partial<IncomeHistory> = {}): IncomeHistory => ({ months: 12, annualRevenue: 60000, source: 'owner_statement', verified: true, ...over });

describe('bandFor', () => {
  it('puts revenue in the right band, lower edge inclusive', () => {
    expect(bandFor(19_999)?.id).toBe('lt_20k');
    expect(bandFor(20_000)?.id).toBe('20_40k');
    expect(bandFor(79_999)?.id).toBe('40_80k');
    expect(bandFor(80_000)?.id).toBe('80_150k');
    expect(bandFor(150_000)?.id).toBe('150k_plus');
    expect(bandFor(900_000)?.id).toBe('150k_plus');
  });

  it('has no band for missing, zero or invalid revenue', () => {
    for (const v of [null, undefined, 0, -5, Number.NaN]) expect(bandFor(v)).toBeNull();
  });

  it('covers every amount with contiguous bands', () => {
    INCOME_BANDS.slice(1).forEach((b, i) => expect(b.min).toBe(INCOME_BANDS[i].max));
    expect(INCOME_BANDS.at(-1)!.max).toBeNull();
  });
});

describe('assessIncome', () => {
  it('counts six or more months of verified positive income for an investor exit', () => {
    expect(assessIncome({ history: hist() })).toMatchObject({ level: 'verified_history', qualifiesForInvestorExit: true, months: 12 });
    expect(assessIncome({ history: hist({ months: 6 }) }).qualifiesForInvestorExit).toBe(true);
  });

  it('accepts reported but unchecked history, labelled as such', () => {
    expect(assessIncome({ history: hist({ verified: false }) })).toMatchObject({ level: 'reported_history', qualifiesForInvestorExit: true });
  });

  it('does not count too little history or negative income', () => {
    const short = assessIncome({ history: hist({ months: 4 }) });
    expect(short.qualifiesForInvestorExit).toBe(false);
    expect(short.reason).toMatch(/Only 4 months/);
    expect(assessIncome({ history: hist({ annualRevenue: undefined, netIncome: -3000 }) }).level).toBe('none');
  });

  it('judges revenue-only history against an assumed cost ratio', () => {
    expect(ASSUMED_COST_RATIO).toBeGreaterThan(0);
    expect(assessIncome({ history: hist({ annualRevenue: 1000, months: 12 }) }).qualifiesForInvestorExit).toBe(true);
  });

  it('treats a known operating rental without figures as unverified, never qualifying', () => {
    expect(assessIncome({ operatingEvidence: true, estimatedAnnualRevenue: 48000 })).toMatchObject({ level: 'operating_unverified', qualifiesForInvestorExit: false, band: { id: '40_80k' } });
  });

  it('treats a market estimate alone as an estimate, not history', () => {
    expect(assessIncome({ estimatedAnnualRevenue: 90000 })).toMatchObject({ level: 'estimate_only', qualifiesForInvestorExit: false, band: { id: '80_150k' } });
    expect(assessIncome({})).toMatchObject({ level: 'none', band: null });
  });
});

describe('toTrailing', () => {
  it('gives the path rules history only when it is real', () => {
    expect(toTrailing(hist({ netIncome: 30000 }))).toEqual({ months: 12, netIncome: 30000 });
    expect(toTrailing(hist())?.netIncome).toBeCloseTo(60000 * (1 - ASSUMED_COST_RATIO));
    expect(toTrailing(null)).toBeNull();
    expect(toTrailing(hist({ months: 3 }))).not.toBeNull();
  });

  it('feeds the Investor exit rule', () => {
    const r = recommendPath({ ...sellEarnInput.path, trailing: toTrailing(hist({ netIncome: 30000 })) });
    expect(r.path).toBe('investor_exit');
  });
});

describe('matchEstimate', () => {
  it('compares reported income with the market estimate by band', () => {
    expect(matchEstimate(50000, hist({ annualRevenue: 60000 }))).toBe('consistent');
    expect(matchEstimate(50000, hist({ annualRevenue: 30000 }))).toBe('consistent');
    expect(matchEstimate(50000, hist({ annualRevenue: 200000 }))).toBe('higher_than_estimate');
    expect(matchEstimate(200000, hist({ annualRevenue: 15000 }))).toBe('lower_than_estimate');
    expect(matchEstimate(null, hist())).toBe('no_estimate');
    expect(matchEstimate(50000, null)).toBe('no_estimate');
  });
});
