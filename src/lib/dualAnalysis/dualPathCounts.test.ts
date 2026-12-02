import { describe, expect, it } from 'vitest';
import { dualKpiValues, parseDualPathCounts } from './dualPathCounts';

const raw = {
  sell_earn: 4, rent_then_list: 1, sell_only: 3, investor_exit: 2, awaiting_review: 5, screened_sell_only: 7925, screened_sell_earn: 72656, screened_investor_exit: 11,
  income_bands: { lt_20k: 122, '20_40k': 566, '40_80k': 759, '80_150k': 243, '150k_plus': 97 },
};

describe('parseDualPathCounts', () => {
  it('reads the RPC response', () => {
    expect(parseDualPathCounts(raw)).toEqual({
      byPath: { sell_earn: 4, rent_then_list: 1, sell_only: 3, investor_exit: 2 },
      awaitingReview: 5,
      screened: { sell_only: 7925, sell_earn: 72656, investor_exit: 11 },
      incomeBands: [
        { id: 'lt_20k', label: 'Under $20k', count: 122 }, { id: '20_40k', label: '$20k to $40k', count: 566 }, { id: '40_80k', label: '$40k to $80k', count: 759 },
        { id: '80_150k', label: '$80k to $150k', count: 243 }, { id: '150k_plus', label: '$150k and up', count: 97 },
      ],
    });
  });

  it('returns null, not zeros, for a missing or broken response', () => {
    expect(parseDualPathCounts(null)).toBeNull();
    expect(parseDualPathCounts('x')).toBeNull();
    expect(parseDualPathCounts({ ...raw, sell_only: undefined })).toBeNull();
    expect(parseDualPathCounts({ ...raw, sell_only: -1 })).toBeNull();
    expect(parseDualPathCounts({ ...raw, awaiting_review: 'many' })).toBeNull();
    expect(parseDualPathCounts({ ...raw, screened_investor_exit: undefined })).toBeNull();
    expect(parseDualPathCounts({ ...raw, income_bands: undefined })).toBeNull();
    expect(parseDualPathCounts({ ...raw, income_bands: { ...raw.income_bands, '40_80k': 'x' } })).toBeNull();
  });

  it('accepts real zeros', () => {
    expect(parseDualPathCounts({ ...raw, sell_earn: 0 })?.byPath.sell_earn).toBe(0);
  });
});

describe('dualKpiValues', () => {
  it('flattens the counts for the KPI Monitor', () => {
    expect(dualKpiValues(parseDualPathCounts(raw)!)).toEqual({
      dualSellEarn: 4, dualRentThenList: 1, dualSellOnly: 3, dualInvestorExit: 2, dualAwaitingReview: 5, screenedSellOnly: 7925, screenedSellEarn: 72656, screenedInvestorExit: 11,
    });
  });
});
