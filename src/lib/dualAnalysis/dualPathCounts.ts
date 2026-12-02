import type { DualPath } from './pathRecommendation';

export interface DualPathCounts {
  /** Leads per confirmed path. */
  byPath: Partial<Record<DualPath, number>>;
  /** Leads with a dual analysis that a person has not confirmed yet. */
  awaitingReview: number;
  /** A first screen from data every lead already has, for leads with no confirmed path. Not a recommendation. */
  screened: { sell_only: number; sell_earn: number };
}

const num = (v: unknown): number | null => {
  const n = Number(v);
  return v !== null && v !== undefined && Number.isFinite(n) && n >= 0 ? n : null;
};

/** Reads the get_dual_path_counts response. Null when any count is missing, so a broken response is never shown as zeros. */
export function parseDualPathCounts(raw: unknown): DualPathCounts | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const values = {
    sell_earn: num(r.sell_earn), rent_then_list: num(r.rent_then_list), sell_only: num(r.sell_only), investor_exit: num(r.investor_exit),
    awaiting: num(r.awaiting_review), screenedSellOnly: num(r.screened_sell_only), screenedSellEarn: num(r.screened_sell_earn),
  };
  if (Object.values(values).some(v => v === null)) return null;
  return {
    byPath: { sell_earn: values.sell_earn!, rent_then_list: values.rent_then_list!, sell_only: values.sell_only!, investor_exit: values.investor_exit! },
    awaitingReview: values.awaiting!,
    screened: { sell_only: values.screenedSellOnly!, sell_earn: values.screenedSellEarn! },
  };
}

/** The numbers the KPI Monitor checks, from the same counts the dashboard strip shows. */
export function dualKpiValues(c: DualPathCounts) {
  return {
    dualSellEarn: c.byPath.sell_earn ?? 0,
    dualRentThenList: c.byPath.rent_then_list ?? 0,
    dualSellOnly: c.byPath.sell_only ?? 0,
    dualInvestorExit: c.byPath.investor_exit ?? 0,
    dualAwaitingReview: c.awaitingReview,
    screenedSellOnly: c.screened.sell_only,
    screenedSellEarn: c.screened.sell_earn,
  };
}
