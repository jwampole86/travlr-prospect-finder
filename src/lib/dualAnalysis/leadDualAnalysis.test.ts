import { describe, expect, it } from 'vitest';
import {
  COMPLIANCE_FOOTER, buildDualAnalysis, dualMergeFields, fillDualFields, isSendable, leadColumns, markReviewed, usesDualAnalysis,
} from './leadDualAnalysis';
import { sellEarnInput } from './testFixtures';

describe('buildDualAnalysis', () => {
  it('computes the sale and rental sides independently and recommends a path', () => {
    const r = buildDualAnalysis(sellEarnInput);
    expect(r.sale).toMatchObject({ valueMid: 820000, sellingCosts: 49200, netProceeds: 770800 });
    expect(r.rental).toMatchObject({ eligibility: 'eligible', grossRevenue: 21204, operatingCosts: 9330, netIncome: 11874 });
    expect(r.recommendation.path).toBe('sell_earn');
    expect(r.ruleInputs).toMatchObject({ saleTimelineMonths: 4, propertyReady: true, eligibility: 'eligible' });
    expect(r.ruleInputs).not.toHaveProperty('rental');
    expect(r.review.status).toBe('pending');
    expect(isSendable(r)).toBe(false);
  });

  it('has no rental figures for a property that is not eligible', () => {
    const r = buildDualAnalysis({ ...sellEarnInput, path: { ...sellEarnInput.path, eligibility: 'not_eligible' } });
    expect(r.rental).toMatchObject({ assumptions: null, grossRevenue: null, netIncome: null });
    expect(r.recommendation.path).toBe('sell_only');
  });

  it('rejects an invalid sale range', () => {
    expect(() => buildDualAnalysis({ ...sellEarnInput, sale: { valueLow: 900000, valueHigh: 800000 } })).toThrow();
  });
});

describe('markReviewed', () => {
  it('confirms the suggestion and fills the lead columns', () => {
    const r = markReviewed(buildDualAnalysis(sellEarnInput), { reviewer: 'agent@avyropro.ai', at: new Date('2026-12-02T10:00:00Z') });
    expect(isSendable(r)).toBe(true);
    expect(leadColumns(r)).toMatchObject({ dual_path: 'sell_earn', dual_path_reviewed_by: 'agent@avyropro.ai', dual_path_reviewed_at: '2026-12-02T10:00:00.000Z' });
  });

  it('leaves the path columns empty until reviewed', () => {
    expect(leadColumns(buildDualAnalysis(sellEarnInput))).toMatchObject({ dual_path: null, dual_path_reviewed_at: null });
  });

  it('requires a reason to override', () => {
    const r = buildDualAnalysis(sellEarnInput);
    expect(() => markReviewed(r, { reviewer: 'a', finalPath: 'sell_only' })).toThrow();
    const ok = markReviewed(r, { reviewer: 'a', finalPath: 'sell_only', overrideReason: 'Owner wants a clean listing' });
    expect(ok.review).toMatchObject({ finalPath: 'sell_only', overrideReason: 'Owner wants a clean listing' });
    expect(ok.recommendation.path).toBe('sell_earn');
  });

  it('cannot confirm conditional eligibility without a note', () => {
    const r = buildDualAnalysis({ ...sellEarnInput, path: { ...sellEarnInput.path, eligibility: 'conditional', conditionalPathIsShort: true } });
    expect(() => markReviewed(r, { reviewer: 'a' })).toThrow(/note/);
    expect(isSendable(markReviewed(r, { reviewer: 'a', conditionNote: 'HOA vote on Jan 15' }))).toBe(true);
  });
});

describe('merge fields', () => {
  const record = markReviewed(buildDualAnalysis(sellEarnInput), { reviewer: 'a' });

  it('formats sale and rental values', () => {
    const f = dualMergeFields(record);
    expect(f.saleRange).toBe('$780,000 to $860,000');
    expect(f.saleNet).toBe('$770,800');
    expect(f.sellingCosts).toBe('-$49,200');
    expect(f.rentalNet).toBe('$11,874');
    expect(f.rentalWindow).toBe('4-month');
    expect(f.path).toBe('Sell + Earn');
    expect(f.assumptions).toContain('62% occupancy');
  });

  it('says plainly when the rental is not available', () => {
    const r = markReviewed(buildDualAnalysis({ ...sellEarnInput, path: { ...sellEarnInput.path, eligibility: 'not_eligible' } }), { reviewer: 'a' });
    expect(dualMergeFields(r).rentalNet).toBe('Not available (rental not eligible)');
  });

  it('fills only dual fields and leaves others alone', () => {
    expect(fillDualFields('{{saleNet}} for {{address}}', record)).toBe('$770,800 for {{address}}');
  });

  it('detects dual fields in text', () => {
    expect(usesDualAnalysis('Net {{ rentalNet }}')).toBe(true);
    expect(usesDualAnalysis('Hi {{contactName}} at {{address}}')).toBe(false);
  });

  it('has a footer with the disclaimer and opt-out language', () => {
    expect(COMPLIANCE_FOOTER).toMatch(/illustrative/);
    expect(COMPLIANCE_FOOTER).toMatch(/licensed partner brokerages/);
    expect(COMPLIANCE_FOOTER).toMatch(/reply STOP/);
  });
});
