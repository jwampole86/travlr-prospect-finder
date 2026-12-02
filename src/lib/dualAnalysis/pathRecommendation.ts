/**
 * Dual-analysis path recommendation: compares an independent sale analysis with an independent temporary-rental
 * analysis and suggests one of four paths. Pure and deterministic; a person always confirms the suggestion before a
 * partner introduction or campaign send (see applyOverride for recording a different choice).
 *
 * Rules run in priority order: sell only, sell + earn, rent while preparing to list, investor exit.
 */

export type Eligibility = 'eligible' | 'not_eligible' | 'conditional';
export type DualPath = 'sell_only' | 'sell_earn' | 'rent_then_list' | 'investor_exit';
export type PathConfidence = 'high' | 'medium' | 'needs_review';

/** Rental assumptions for the window being evaluated. Rates are fractions (0.62 = 62%). */
export interface RentalAssumptions {
  occupancy: number;
  adr: number;
  windowDays: number;
  /** Operating costs as a share of gross revenue: management, cleaning, utilities, supplies, reserves. */
  expenseRatio: number;
  /** One-time furnishing or setup cost charged against the window. */
  setupCost?: number;
}

export interface OwnerSignals {
  needsUnencumberedSale?: boolean;
  prefersFastestSale?: boolean;
  investorBuyerPreference?: boolean;
  /** The owner is not ready to list yet. */
  notReadyToList?: boolean;
}

export interface PathInput {
  eligibility: Eligibility;
  /** Required when eligibility is conditional; the path cannot be confirmed without it. */
  conditionNote?: string;
  /** For conditional eligibility: the condition can clearly be met on a short timeline. */
  conditionalPathIsShort?: boolean;
  /** Missing means the rental analysis has not been completed. */
  rental?: RentalAssumptions | null;
  /** Months until the property is expected to list or receive an offer. */
  saleTimelineMonths: number;
  /** Operationally ready for short-term rental, or can be ready with minimal delay. */
  propertyReady: boolean;
  /** Rental calendar can be coordinated around showings with a defined handover date. Defaults to true. */
  canCoordinateShowings?: boolean;
  /** A booking window exists before active showings begin. */
  preListingWindow?: boolean;
  owner?: OwnerSignals;
  trailing?: { months: number; netIncome: number } | null;
  /** The analysis shows the property is worth more or sells better as an income-producing asset. */
  worthMoreAsIncomeAsset?: boolean;
  /** Full performance data and assumptions can be shared with a buyer. Defaults to true. */
  fullDisclosureAvailable?: boolean;
}

export interface Sensitivity {
  base: number;
  /** Occupancy -10 pts and ADR -10%. */
  conservative: number;
  /** Operating costs +8 pts of gross. */
  expenseStress: number;
  /** Sale window one month shorter; null when the window is 30 days or less. */
  shortWindow: number | null;
  /** Occupancy +5 pts, ADR +5%, operating costs -3 pts. */
  upside: number;
}

export interface PathRecommendation {
  path: DualPath;
  rationale: string;
  rulesFired: string[];
  confidence: PathConfidence;
  alternatePath?: DualPath;
  flags: string[];
  /** Null when the rental analysis is missing or the property is not eligible. */
  sensitivity: Sensitivity | null;
  /** Assumptions as supplied. Windows under SHORT_WINDOW_DAYS get the occupancy haircut inside rentalNet. */
  assumptionsUsed: RentalAssumptions | null;
}

export interface PathOverride {
  path: DualPath;
  reason: string;
  reviewer: string;
  at?: string;
}

/** Windows shorter than this get an automatic occupancy haircut: fewer turns leave less room for error. */
export const SHORT_WINDOW_DAYS = 60;
export const SHORT_WINDOW_OCCUPANCY_HAIRCUT = 0.05;
/** A positive base case whose upside case is below this is treated as a weak rental opportunity. */
export const WEAK_UPSIDE_NET = 2000;
/** Trailing income history needed to count as substantial. */
export const MIN_TRAILING_MONTHS = 6;
/** Trailing income history strong enough to prefer an investor exit over sell + earn. */
export const STRONG_TRAILING_MONTHS = 12;
export const MEDIUM_TIMELINE_MAX_MONTHS = 6;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Gross revenue for a window, after the automatic occupancy haircut on short windows. */
export function rentalGross(a: RentalAssumptions): number {
  const occupancy = clamp01(a.windowDays < SHORT_WINDOW_DAYS ? a.occupancy - SHORT_WINDOW_OCCUPANCY_HAIRCUT : a.occupancy);
  return occupancy * Math.max(0, a.windowDays) * Math.max(0, a.adr);
}

/** Net temporary income for a window after operating costs and setup cost. */
export function rentalNet(a: RentalAssumptions): number {
  return rentalGross(a) * (1 - clamp01(a.expenseRatio)) - (a.setupCost ?? 0);
}

export function buildSensitivity(a: RentalAssumptions): Sensitivity {
  return {
    base: rentalNet(a),
    conservative: rentalNet({ ...a, occupancy: a.occupancy - 0.1, adr: a.adr * 0.9 }),
    expenseStress: rentalNet({ ...a, expenseRatio: a.expenseRatio + 0.08 }),
    shortWindow: a.windowDays > 30 ? rentalNet({ ...a, windowDays: a.windowDays - 30 }) : null,
    upside: rentalNet({ ...a, occupancy: a.occupancy + 0.05, adr: a.adr * 1.05, expenseRatio: a.expenseRatio - 0.03 }),
  };
}

const valid = (r?: RentalAssumptions | null): r is RentalAssumptions =>
  !!r && [r.occupancy, r.adr, r.windowDays, r.expenseRatio].every(Number.isFinite) && r.windowDays > 0;

export function recommendPath(input: PathInput): PathRecommendation {
  const flags: string[] = [];
  const fired: string[] = [];
  const owner = input.owner ?? {};
  const eligible = input.eligibility !== 'not_eligible';
  const rental = eligible && valid(input.rental) ? input.rental : null;
  const sens = rental ? buildSensitivity(rental) : null;
  const net = sens?.base ?? null;
  const longTimeline = input.saleTimelineMonths > MEDIUM_TIMELINE_MAX_MONTHS;
  const canShow = input.canCoordinateShowings ?? true;

  if (rental && rental.windowDays < SHORT_WINDOW_DAYS) flags.push('short_window_haircut');
  if (input.eligibility === 'conditional' && !input.conditionNote?.trim()) flags.push('conditional_note_required');
  if (eligible && !rental) flags.push('rental_analysis_missing');

  // Positive in the base case but not under a primary downside: extra review before recommending a rental path.
  const fragile = sens && sens.base > 0
    ? (['conservative', 'expenseStress', 'shortWindow'] as const).filter(k => sens[k] !== null && (sens[k] as number) <= 0)
    : [];
  if (fragile.length > 0) flags.push('fragile_downside');
  const weakUpside = !!sens && sens.base > 0 && sens.upside < WEAK_UPSIDE_NET;
  if (weakUpside) flags.push('weak_upside');

  const done = (rec: { path: DualPath; rationale: string; alternatePath?: DualPath; confidence?: PathConfidence }): PathRecommendation => {
    const needsReview = flags.some(f => f !== 'short_window_haircut');
    return {
      ...rec,
      confidence: needsReview ? 'needs_review' : rec.confidence ?? 'high',
      rulesFired: fired,
      flags,
      sensitivity: sens,
      assumptionsUsed: rental,
    };
  };

  // Rule 1: sell only. The showings clause does not apply when a pre-listing window exists and listing is not imminent.
  const prelistOk = !!input.preListingWindow && (longTimeline || !!owner.notReadyToList);
  const sellOnly: string[] = [];
  if (input.eligibility === 'not_eligible') sellOnly.push('rental is not eligible');
  if (net !== null && net <= 0) sellOnly.push('projected net temporary income is $0 or less');
  if (owner.needsUnencumberedSale) sellOnly.push('the owner needs an unencumbered sale');
  if (owner.prefersFastestSale) sellOnly.push('the owner wants the fastest possible sale');
  if (!canShow && !prelistOk) sellOnly.push('showings and rentals cannot share the window');
  if (sellOnly.length > 0) {
    fired.push('sell_only');
    return done({ path: 'sell_only', rationale: `Sell only: ${sellOnly.join('; ')}.` });
  }

  const hasTrailing = !!input.trailing && input.trailing.months >= MIN_TRAILING_MONTHS && input.trailing.netIncome > 0;
  const strongTrailing = hasTrailing && input.trailing!.months >= STRONG_TRAILING_MONTHS;
  const investorOk = (hasTrailing || !!owner.investorBuyerPreference || !!input.worthMoreAsIncomeAsset) && (input.fullDisclosureAvailable ?? true);
  const eligibleOrShortCondition = input.eligibility === 'eligible' || (input.eligibility === 'conditional' && !!input.conditionalPathIsShort);

  const sellEarnOk = eligibleOrShortCondition && net !== null && net > 0 && !longTimeline && input.propertyReady && canShow;
  const rentListOk = input.eligibility === 'eligible' && net !== null && net > 0
    && (longTimeline || !!owner.notReadyToList) && !!input.preListingWindow && input.propertyReady;

  const alternateFor = (p: DualPath): DualPath | undefined => {
    if (fragile.length > 0) return 'sell_only';
    if (p === 'investor_exit') return sellEarnOk ? 'sell_earn' : rentListOk ? 'rent_then_list' : undefined;
    return investorOk ? 'investor_exit' : undefined;
  };
  const midConfidence = input.eligibility === 'conditional' ? 'medium' : undefined;

  if (sellEarnOk || rentListOk) {
    if (weakUpside) {
      fired.push('sell_only:weak_upside');
      return done({ path: 'sell_only', rationale: 'Sell only: the rental is only marginally positive even in the upside case.', alternatePath: sellEarnOk ? 'sell_earn' : 'rent_then_list' });
    }
    // Tie-breaker: sell + earn wins over investor exit unless the owner prefers an investor buyer or income history is strong.
    if (!(sellEarnOk && investorOk && (owner.investorBuyerPreference || strongTrailing))) {
      const path: DualPath = sellEarnOk ? 'sell_earn' : 'rent_then_list';
      fired.push(path);
      if (sellEarnOk && investorOk) fired.push('tiebreak:sell_earn_over_investor_exit');
      const netText = `$${Math.round(net!).toLocaleString('en-US')}`;
      const rationale = path === 'sell_earn'
        ? `Sell + Earn: the rental is ${input.eligibility === 'eligible' ? 'eligible' : 'conditionally eligible with a short path'}, projects ${netText} net during a ${input.saleTimelineMonths}-month sale window, and the property is ready.`
        : `Rent while preparing to list: the rental is eligible and projects ${netText} net, with a pre-listing booking window before showings begin.`;
      return done({ path, rationale, alternatePath: alternateFor(path), confidence: midConfidence });
    }
  }

  if (investorOk) {
    fired.push('investor_exit');
    const why = owner.investorBuyerPreference ? 'the owner prefers an investor buyer' : hasTrailing ? 'there is positive trailing income history' : 'the property is worth more as an income asset';
    return done({ path: 'investor_exit', rationale: `Investor exit: ${why}, and full performance data can be disclosed.`, alternatePath: alternateFor('investor_exit'), confidence: midConfidence });
  }

  // No rental or investor rule matched: selling is the conservative fallback.
  fired.push('sell_only:fallback');
  return done({
    path: 'sell_only',
    rationale: `Sell only: ${rental ? 'no rental or investor path met its conditions' : 'the rental analysis is incomplete'}.`,
    confidence: 'medium',
  });
}

/** Records a reviewer's different choice and keeps the suggestion. The reason is required so the record stays auditable. */
export function applyOverride(rec: PathRecommendation, override: PathOverride): PathRecommendation & { finalPath: DualPath; override: Required<PathOverride> } {
  if (!override.reason.trim()) throw new Error('An override reason is required');
  if (!override.reviewer.trim()) throw new Error('An override reviewer is required');
  return { ...rec, finalPath: override.path, override: { ...override, at: override.at ?? new Date().toISOString() } };
}
