import {
  applyOverride,
  buildSensitivity,
  recommendPath,
  rentalGross,
  type DualPath,
  type Eligibility,
  type PathInput,
  type PathRecommendation,
  type RentalAssumptions,
  type Sensitivity,
} from './pathRecommendation';
import type { AiReview } from './aiReview';
import type { DraftMeta } from './draft';

/**
 * The dual-analysis record stored in leads.dual_analysis, plus the merge fields campaigns pull from it.
 * Sale and rental are computed independently; the recommendation compares them; a person confirms it before anything is sent.
 */

export const DEFAULT_SELLING_COST_RATE = 0.06;

export const PATH_LABELS: Record<DualPath, string> = {
  sell_only: 'Sell only',
  sell_earn: 'Sell + Earn',
  rent_then_list: 'Rent while preparing to list',
  investor_exit: 'Investor exit',
};

const ELIGIBILITY_LABELS: Record<Eligibility, string> = {
  eligible: 'Eligible',
  not_eligible: 'Not eligible',
  conditional: 'Conditional',
};

export interface SaleAnalysis {
  valueLow: number;
  valueHigh: number;
  valueMid: number;
  sellingCostRate: number;
  sellingCosts: number;
  netProceeds: number;
  /** Estimated time to an offer, in months. */
  timeToOfferMonths?: { low: number; high: number };
}

export interface RentalAnalysis {
  eligibility: Eligibility;
  conditionNote?: string;
  /** Null when the property is not eligible or the rental analysis is not done. */
  assumptions: RentalAssumptions | null;
  grossRevenue: number | null;
  operatingCosts: number | null;
  netIncome: number | null;
}

export interface DualAnalysisReview {
  status: 'pending' | 'reviewed';
  reviewedBy?: string;
  reviewedAt?: string;
  finalPath?: DualPath;
  overrideReason?: string;
}

export interface DualAnalysisRecord {
  version: 1;
  computedAt: string;
  sale: SaleAnalysis;
  rental: RentalAnalysis;
  sensitivity: Sensitivity | null;
  recommendation: PathRecommendation;
  /** What the path rules were given besides the rental assumptions (timeline, readiness, owner signals, income history), so the result can be re-checked. */
  ruleInputs?: Omit<PathInput, 'rental'>;
  review: DualAnalysisReview;
  /** An AI second opinion, saved for the person who confirms the path. Advisory only: it never confirms or changes the path. */
  aiReview?: AiReview;
  /** Set when the analysis was drafted from lead data: which numbers were assumed rather than known. */
  draft?: DraftMeta;
}

export interface BuildDualAnalysisInput {
  sale: { valueLow: number; valueHigh: number; sellingCostRate?: number; timeToOfferMonths?: { low: number; high: number } };
  /** Everything the path rules need. The rental assumptions inside are also stored as the rental analysis. */
  path: PathInput;
  now?: Date;
}

const round = (n: number) => Math.round(n);

/** Runs both analyses and the path rules. The result is "pending" until markReviewed is called. */
export function buildDualAnalysis(input: BuildDualAnalysisInput): DualAnalysisRecord {
  const { sale, path } = input;
  if (!(sale.valueLow > 0) || !(sale.valueHigh >= sale.valueLow)) throw new Error('Sale value range is required (low > 0 and high >= low)');
  const rate = sale.sellingCostRate ?? DEFAULT_SELLING_COST_RATE;
  const valueMid = (sale.valueLow + sale.valueHigh) / 2;

  const recommendation = recommendPath(path);
  const { rental: _rental, ...ruleInputs } = path;
  const a = recommendation.assumptionsUsed;
  const sensitivity = a ? buildSensitivity(a) : null;
  const gross = a ? rentalGross(a) : null;
  const net = sensitivity?.base ?? null;

  return {
    version: 1,
    computedAt: (input.now ?? new Date()).toISOString(),
    sale: {
      valueLow: round(sale.valueLow),
      valueHigh: round(sale.valueHigh),
      valueMid: round(valueMid),
      sellingCostRate: rate,
      sellingCosts: round(valueMid * rate),
      netProceeds: round(valueMid * (1 - rate)),
      timeToOfferMonths: sale.timeToOfferMonths,
    },
    rental: {
      eligibility: path.eligibility,
      conditionNote: path.conditionNote,
      assumptions: a,
      grossRevenue: gross === null ? null : round(gross),
      operatingCosts: gross === null || net === null ? null : round(gross - net),
      netIncome: net === null ? null : round(net),
    },
    sensitivity,
    recommendation,
    ruleInputs,
    review: { status: 'pending' },
  };
}

/**
 * A person confirms the suggested path, or overrides it with a reason. Conditional eligibility cannot be confirmed without a note
 * explaining the condition.
 */
export function markReviewed(
  record: DualAnalysisRecord,
  review: { reviewer: string; finalPath?: DualPath; overrideReason?: string; conditionNote?: string; at?: Date }
): DualAnalysisRecord {
  if (!review.reviewer.trim()) throw new Error('A reviewer is required');
  const conditionNote = (review.conditionNote ?? record.rental.conditionNote)?.trim();
  if (record.rental.eligibility === 'conditional' && !conditionNote) {
    throw new Error('Conditional eligibility needs a note explaining the condition before the path is confirmed');
  }
  const finalPath = review.finalPath ?? record.recommendation.path;
  const at = (review.at ?? new Date()).toISOString();
  if (finalPath !== record.recommendation.path) {
    applyOverride(record.recommendation, { path: finalPath, reason: review.overrideReason ?? '', reviewer: review.reviewer, at });
  }
  return {
    ...record,
    rental: { ...record.rental, conditionNote },
    review: {
      status: 'reviewed',
      reviewedBy: review.reviewer,
      reviewedAt: at,
      finalPath,
      overrideReason: finalPath !== record.recommendation.path ? review.overrideReason : undefined,
    },
  };
}

/** True when a person has confirmed the analysis, so its numbers may be quoted to an owner. */
export function isSendable(record: DualAnalysisRecord | null | undefined): record is DualAnalysisRecord {
  return !!record && record.review.status === 'reviewed' && !!record.review.finalPath && !!record.review.reviewedBy;
}

/** The columns to write on the lead row for a record. */
export function leadColumns(record: DualAnalysisRecord) {
  const reviewed = record.review.status === 'reviewed';
  return {
    dual_analysis: record,
    dual_path: reviewed ? record.review.finalPath ?? null : null,
    dual_path_reviewed_at: reviewed ? record.review.reviewedAt ?? null : null,
    dual_path_reviewed_by: reviewed ? record.review.reviewedBy ?? null : null,
  };
}

// ─── Merge fields ────────────────────────────────────────────────────────────

export const DISCLAIMER =
  'Estimates are illustrative and based on market data and stated assumptions. They are not offers to rent, appraisals, or guarantees of income or sale price. Actual results depend on demand, pricing, local regulations, operating costs, and the sale timeline. We do not provide brokerage, legal, tax, or investment advice. Representation is handled by licensed partner brokerages.';

export const EMAIL_OPT_OUT = 'To stop receiving emails from us, reply STOP or use the unsubscribe link. To stop texts, reply STOP to any text.';

/** Shared footer used on every email template. */
export const COMPLIANCE_FOOTER = `${DISCLAIMER}\n\n${EMAIL_OPT_OUT}`;

export const METHODOLOGY_PATH = '/welcome#dual-analysis';

const usd = (n: number) => `${n < 0 ? '-' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
const pct = (n: number) => `${Math.round(n * 100)}%`;
const months = (days: number) => {
  const m = days / 30;
  return `${Number.isInteger(m) ? m : m.toFixed(1)}-month`;
};

/** Merge field names a dual-analysis template may use, in addition to the existing contactName, address, senderName and brand fields. */
export const DUAL_FIELD_NAMES = [
  'saleRange', 'saleMid', 'sellingCosts', 'saleNet',
  'eligibility', 'rentalWindow', 'rentalGross', 'rentalCosts', 'rentalNet', 'conservativeNet',
  'assumptions', 'path', 'pathRationale',
] as const;
export type DualFieldName = (typeof DUAL_FIELD_NAMES)[number];

/** Fields that need a reviewed analysis. Template text that contains one of these is never sent without it. */
export const DUAL_FIELD_PATTERN = new RegExp(`\\{\\{\\s*(?:${DUAL_FIELD_NAMES.join('|')})\\s*\\}\\}`);

export function usesDualAnalysis(text: string): boolean {
  return DUAL_FIELD_PATTERN.test(text);
}

/** The values for every dual-analysis merge field. The rental fields say so plainly when the rental is not available. */
export function dualMergeFields(record: DualAnalysisRecord): Record<DualFieldName, string> {
  const { sale, rental, sensitivity, recommendation, review } = record;
  const a = rental.assumptions;
  const unavailable = rental.eligibility === 'not_eligible' ? 'Not available (rental not eligible)' : 'Not available';
  return {
    saleRange: `${usd(sale.valueLow)} to ${usd(sale.valueHigh)}`,
    saleMid: usd(sale.valueMid),
    sellingCosts: usd(-sale.sellingCosts),
    saleNet: usd(sale.netProceeds),
    eligibility: ELIGIBILITY_LABELS[rental.eligibility] + (rental.eligibility === 'conditional' && rental.conditionNote ? `: ${rental.conditionNote}` : ''),
    rentalWindow: a ? months(a.windowDays) : unavailable,
    rentalGross: rental.grossRevenue === null ? unavailable : usd(rental.grossRevenue),
    rentalCosts: rental.operatingCosts === null ? unavailable : usd(-rental.operatingCosts),
    rentalNet: rental.netIncome === null ? unavailable : usd(rental.netIncome),
    conservativeNet: sensitivity ? usd(sensitivity.conservative) : unavailable,
    assumptions: a
      ? `${pct(a.occupancy)} occupancy, $${Math.round(a.adr)} average daily rate, operating costs at ${pct(a.expenseRatio)} of revenue${a.setupCost ? `, ${usd(a.setupCost)} one-time setup` : ''}, ${pct(record.sale.sellingCostRate)} selling costs`
      : `${pct(record.sale.sellingCostRate)} selling costs`,
    path: PATH_LABELS[review.finalPath ?? recommendation.path],
    pathRationale: review.finalPath && review.finalPath !== recommendation.path ? `Reviewed by our team: ${PATH_LABELS[review.finalPath]}.` : recommendation.rationale,
  };
}

/** Replaces dual-analysis merge fields. Any other {{field}} is left for the caller's own resolver. */
export function fillDualFields(text: string, record: DualAnalysisRecord): string {
  const fields = dualMergeFields(record);
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (whole, name: string) => (name in fields ? fields[name as DualFieldName] : whole));
}
