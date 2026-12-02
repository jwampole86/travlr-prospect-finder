import { MIN_TRAILING_MONTHS } from './pathRecommendation';

/**
 * Income history for the Investor exit path. A lead record rarely holds real trailing income, so this separates what is known from what is
 * only estimated, puts annual revenue into fixed bands, and lets an estimate be matched against reported history when it arrives.
 * The band edges are repeated in the get_dual_path_counts SQL function (migration 20261202230000); change both together.
 */

export interface IncomeBand { id: 'lt_20k' | '20_40k' | '40_80k' | '80_150k' | '150k_plus'; label: string; min: number; max: number | null }

/** Annual gross revenue bands. min is inclusive, max is exclusive. */
export const INCOME_BANDS: readonly IncomeBand[] = [
  { id: 'lt_20k', label: 'Under $20k', min: 0, max: 20_000 },
  { id: '20_40k', label: '$20k to $40k', min: 20_000, max: 40_000 },
  { id: '40_80k', label: '$40k to $80k', min: 40_000, max: 80_000 },
  { id: '80_150k', label: '$80k to $150k', min: 80_000, max: 150_000 },
  { id: '150k_plus', label: '$150k and up', min: 150_000, max: null },
];

export function bandFor(annualRevenue: number | null | undefined): IncomeBand | null {
  if (annualRevenue === null || annualRevenue === undefined || !Number.isFinite(annualRevenue) || annualRevenue <= 0) return null;
  return INCOME_BANDS.find(b => annualRevenue >= b.min && (b.max === null || annualRevenue < b.max)) ?? null;
}

/** Stored in leads.income_history. */
export interface IncomeHistory {
  /** Months of operating history the figures cover. */
  months: number;
  /** Gross revenue over the last 12 months, or annualised from the months given. */
  annualRevenue?: number;
  /** Net income over the same period, when known. */
  netIncome?: number;
  source: 'owner_statement' | 'platform_report' | 'manager_report' | 'public_listing' | 'other';
  /** A person has seen the statement or report. */
  verified: boolean;
}

export type EvidenceLevel =
  | 'verified_history'      // a person checked a statement or report
  | 'reported_history'      // the owner or a manager reported it, unchecked
  | 'operating_unverified'  // the home is known to run as a short-term rental, no figures
  | 'estimate_only'         // only a market income estimate (for example AirDNA)
  | 'none';

export interface IncomeAssessment {
  level: EvidenceLevel;
  band: IncomeBand | null;
  /** Months of history behind the figures (0 when there are none). */
  months: number;
  /** The history is enough for the Investor exit rule: at least six months, positive income, and reported or verified. */
  qualifiesForInvestorExit: boolean;
  /** Plain-language reason, for the review screen. */
  reason: string;
}

/** Costs assumed against revenue when only gross revenue is known. Used to judge whether history is positive, never shown as a figure. */
export const ASSUMED_COST_RATIO = 0.45;

export function assessIncome(input: {
  history?: IncomeHistory | null;
  operatingEvidence?: boolean;
  estimatedAnnualRevenue?: number | null;
}): IncomeAssessment {
  const h = input.history;
  if (h && h.months > 0 && ((h.annualRevenue ?? 0) > 0 || (h.netIncome ?? 0) > 0)) {
    const net = h.netIncome ?? (h.annualRevenue ?? 0) * (1 - ASSUMED_COST_RATIO);
    const enough = h.months >= MIN_TRAILING_MONTHS && net > 0;
    return {
      level: h.verified ? 'verified_history' : 'reported_history',
      band: bandFor(h.annualRevenue),
      months: h.months,
      qualifiesForInvestorExit: enough,
      reason: enough
        ? `${h.months} months of ${h.verified ? 'verified' : 'reported'} positive income`
        : h.months < MIN_TRAILING_MONTHS ? `Only ${h.months} months of history; ${MIN_TRAILING_MONTHS} are needed` : 'Income is not positive',
    };
  }
  if (input.operatingEvidence) {
    return { level: 'operating_unverified', band: bandFor(input.estimatedAnnualRevenue), months: 0, qualifiesForInvestorExit: false, reason: 'Known to run as a short-term rental; no income figures yet' };
  }
  const band = bandFor(input.estimatedAnnualRevenue);
  if (band) return { level: 'estimate_only', band, months: 0, qualifiesForInvestorExit: false, reason: 'A market income estimate only, not the property\'s own history' };
  return { level: 'none', band: null, months: 0, qualifiesForInvestorExit: false, reason: 'No income information' };
}

/** The shape the path rules take for income history. Null unless the history is real and long enough to count. */
export function toTrailing(history: IncomeHistory | null | undefined): { months: number; netIncome: number } | null {
  const a = assessIncome({ history });
  if (!history || (a.level !== 'verified_history' && a.level !== 'reported_history')) return null;
  return { months: history.months, netIncome: history.netIncome ?? (history.annualRevenue ?? 0) * (1 - ASSUMED_COST_RATIO) };
}

export type EstimateMatch = 'consistent' | 'higher_than_estimate' | 'lower_than_estimate' | 'no_estimate';

/** Compares reported income with the market estimate by band, to catch a market estimate that was far off or a figure that looks wrong. */
export function matchEstimate(estimatedAnnualRevenue: number | null | undefined, history: IncomeHistory | null | undefined): EstimateMatch {
  const est = bandFor(estimatedAnnualRevenue);
  const act = bandFor(history?.annualRevenue);
  if (!est || !act) return 'no_estimate';
  const diff = INCOME_BANDS.findIndex(b => b.id === act.id) - INCOME_BANDS.findIndex(b => b.id === est.id);
  return Math.abs(diff) <= 1 ? 'consistent' : diff > 0 ? 'higher_than_estimate' : 'lower_than_estimate';
}
