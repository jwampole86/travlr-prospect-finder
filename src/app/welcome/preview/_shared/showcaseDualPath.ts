import type { DualPathCounts } from '@/lib/dualAnalysis/dualPathCounts';
import type { KpiRow } from '@/components/KpiReconciliationTable';
import { KPI_METRIC_DEFINITIONS, type MetricId } from '@/lib/kpiDefinitions';

/** Made-up counts for the marketing previews of the Dual-Path Outcomes strip. */
export const SAMPLE_DUAL_COUNTS: DualPathCounts = {
  byPath: { sell_earn: 142, rent_then_list: 38, sell_only: 96, investor_exit: 21 },
  awaitingReview: 19,
  screened: { sell_only: 412, sell_earn: 1_860, investor_exit: 64 },
  incomeBands: [
    { id: 'lt_20k', label: 'Under $20k', count: 120 },
    { id: '20_40k', label: '$20k to $40k', count: 540 },
    { id: '40_80k', label: '$40k to $80k', count: 760 },
    { id: '80_150k', label: '$80k to $150k', count: 240 },
    { id: '150k_plus', label: '$150k and up', count: 95 },
  ],
};

const make = (metricId: MetricId, displayed: number, canonical = displayed): KpiRow => {
  const def = KPI_METRIC_DEFINITIONS[metricId];
  const difference = Math.abs(canonical - displayed);
  return {
    metricId, label: def.label, description: def.description, definition: def.canonicalDefinition, displayed, canonical, difference, tolerance: def.tolerance,
    status: difference > def.tolerance * 2 ? 'critical' : difference > def.tolerance ? 'warning' : 'ok', errorMessage: null, clickThroughFilter: def.clickThroughFilter,
  };
};

/** Made-up reconciliation rows for the marketing preview of the KPI Monitor: most match, one drifts, and a dual-path row is still empty. */
export const SAMPLE_KPI_ROWS: KpiRow[] = [
  make('TOTAL_LEADS', 1_248), make('HIGH_PRIORITY', 94), make('ACTION_NEEDED', 112, 118), make('FULLY_VERIFIED', 812), make('STR_ELIGIBLE', 412),
  make('DUAL_SELL_EARN', 142), make('DUAL_RENT_THEN_LIST', 38), make('DUAL_SELL_ONLY', 96), make('DUAL_INVESTOR_EXIT', 0), make('DUAL_AWAITING_REVIEW', 19),
  make('SCREENED_SELL_ONLY', 412), make('SCREENED_SELL_EARN', 1_860),
];
