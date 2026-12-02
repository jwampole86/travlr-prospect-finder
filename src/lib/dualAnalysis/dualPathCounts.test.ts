import { describe, expect, it } from 'vitest';
import { dualKpiValues, parseDualPathCounts } from './dualPathCounts';

const raw = { sell_earn: 4, rent_then_list: 1, sell_only: 3, investor_exit: 2, awaiting_review: 5, screened_sell_only: 7925, screened_sell_earn: 72656 };

describe('parseDualPathCounts', () => {
  it('reads the RPC response', () => {
    expect(parseDualPathCounts(raw)).toEqual({
      byPath: { sell_earn: 4, rent_then_list: 1, sell_only: 3, investor_exit: 2 },
      awaitingReview: 5,
      screened: { sell_only: 7925, sell_earn: 72656 },
    });
  });

  it('returns null, not zeros, for a missing or broken response', () => {
    expect(parseDualPathCounts(null)).toBeNull();
    expect(parseDualPathCounts('x')).toBeNull();
    expect(parseDualPathCounts({ ...raw, sell_only: undefined })).toBeNull();
    expect(parseDualPathCounts({ ...raw, sell_only: -1 })).toBeNull();
    expect(parseDualPathCounts({ ...raw, awaiting_review: 'many' })).toBeNull();
  });

  it('accepts real zeros', () => {
    expect(parseDualPathCounts({ ...raw, sell_earn: 0 })?.byPath.sell_earn).toBe(0);
  });
});

describe('dualKpiValues', () => {
  it('flattens the counts for the KPI Monitor', () => {
    expect(dualKpiValues(parseDualPathCounts(raw)!)).toEqual({
      dualSellEarn: 4, dualRentThenList: 1, dualSellOnly: 3, dualInvestorExit: 2, dualAwaitingReview: 5, screenedSellOnly: 7925, screenedSellEarn: 72656,
    });
  });
});
