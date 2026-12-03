import { buildDualAnalysis, type DualAnalysisRecord } from './leadDualAnalysis';
import type { Eligibility } from './pathRecommendation';

/**
 * Drafting a dual analysis from the data a lead already has, and rebuilding it from numbers a reviewer edits. A draft is only a starting point:
 * nothing is quoted to an owner until a person confirms it (see markReviewed). Inputs the lead cannot supply are filled with a stated default and
 * listed in `defaulted`, so the reviewer can see exactly which numbers were assumed. The server always rebuilds the record from these inputs
 * rather than trusting numbers sent by the browser.
 */

export interface DraftInputs {
  eligibility: Eligibility;
  /** Required before a conditional analysis can be confirmed. */
  conditionNote: string;
  /** For conditional eligibility: the condition can clearly be met on a short timeline. */
  conditionalShort: boolean;
  /** Estimated sale value (midpoint). The range is this plus or minus 5 percent. */
  value: number;
  /** Expected sale window in months. */
  months: number;
  /** Occupancy, percent. */
  occupancy: number;
  /** Average daily rate, dollars. */
  adr: number;
  /** Operating costs as a percent of gross revenue. */
  expenseRatio: number;
  /** One-time furnishing and setup cost. */
  setup: number;
  ready: boolean;
  needsFastSale: boolean;
  investorBuyer: boolean;
  /** Net income over the last 12 months of reported operation, when there is a record. */
  trailingNet12m: number | null;
}

export const VALUE_BAND = 0.05;

export const INPUT_LIMITS = {
  value: [50_000, 25_000_000], months: [1, 24], occupancy: [5, 95], adr: [20, 3_000], expenseRatio: [10, 80], setup: [0, 100_000],
} as const;

export type DefaultedField = 'months' | 'ready' | 'setup' | 'expenseRatio';

export const DEFAULTS = { months: 4, ready: true, setup: 0, expenseRatio: 44 } as const;

/** The analysis for a set of inputs. Pending until a person confirms it. */
export function buildFromInputs(i: DraftInputs, now?: Date): DualAnalysisRecord {
  const rentalEligible = i.eligibility !== 'not_eligible';
  return buildDualAnalysis({
    now,
    sale: { valueLow: i.value * (1 - VALUE_BAND), valueHigh: i.value * (1 + VALUE_BAND) },
    path: {
      eligibility: i.eligibility,
      conditionNote: i.eligibility === 'conditional' ? i.conditionNote.trim() || undefined : undefined,
      conditionalPathIsShort: i.eligibility === 'conditional' ? i.conditionalShort : undefined,
      rental: rentalEligible ? { occupancy: i.occupancy / 100, adr: i.adr, windowDays: i.months * 30, expenseRatio: i.expenseRatio / 100, setupCost: i.setup } : null,
      saleTimelineMonths: i.months,
      propertyReady: i.ready,
      preListingWindow: i.months > 6,
      owner: { needsUnencumberedSale: i.needsFastSale, investorBuyerPreference: i.investorBuyer },
      trailing: i.trailingNet12m === null ? null : { months: 12, netIncome: i.trailingNet12m },
    },
  });
}

/** The editable inputs behind a stored analysis, so a reviewer can change a number and see the result. */
export function inputsFromRecord(r: DualAnalysisRecord): DraftInputs {
  const a = r.rental.assumptions;
  const rule = (r.ruleInputs ?? {}) as { saleTimelineMonths?: number; propertyReady?: boolean; conditionalPathIsShort?: boolean; owner?: { needsUnencumberedSale?: boolean; investorBuyerPreference?: boolean }; trailing?: { netIncome: number } | null };
  return {
    eligibility: r.rental.eligibility,
    conditionNote: r.rental.conditionNote ?? '',
    conditionalShort: !!rule.conditionalPathIsShort,
    value: r.sale.valueMid,
    months: rule.saleTimelineMonths ?? DEFAULTS.months,
    occupancy: a ? Math.round(a.occupancy * 100) : 55,
    adr: a ? Math.round(a.adr) : 250,
    expenseRatio: a ? Math.round(a.expenseRatio * 100) : DEFAULTS.expenseRatio,
    setup: a?.setupCost ?? 0,
    ready: rule.propertyReady ?? true,
    needsFastSale: !!rule.owner?.needsUnencumberedSale,
    investorBuyer: !!rule.owner?.investorBuyerPreference,
    trailingNet12m: rule.trailing?.netIncome ?? null,
  };
}

// ─── From a lead ─────────────────────────────────────────────────────────────

export interface DraftLead {
  id: string;
  price?: number | null;
  price_type?: string | null;
  regulation_status?: string | null;
  estimated_adr?: number | null;
  estimated_occupancy?: number | null;
  estimated_gross_monthly?: number | null;
  estimated_net_monthly?: number | null;
}

export type SkipReason = 'no_sale_price' | 'regulation_unknown' | 'no_rental_estimate';

export const SKIP_LABELS: Record<SkipReason, string> = {
  no_sale_price: 'No sale price on record',
  regulation_unknown: 'Short-term rental rules not yet researched (status Unknown)',
  no_rental_estimate: 'Rental allowed or restricted, but no ADR or occupancy estimate',
};

export interface DraftMeta {
  source: 'lead_data';
  /** Fields that had no data and were set to a default. */
  defaulted: DefaultedField[];
  /** Where each filled number came from, in plain words. */
  notes: string[];
  /** True once a reviewer changed the numbers before confirming. */
  edited?: boolean;
}

export type DraftResult =
  | { ok: true; record: DualAnalysisRecord; inputs: DraftInputs; meta: DraftMeta }
  | { ok: false; reason: SkipReason };

const ELIGIBILITY: Record<string, Eligibility> = { Allowed: 'eligible', Restricted: 'conditional', Prohibited: 'not_eligible' };
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** The inputs a lead supports, or the reason it cannot be drafted. Never invents a rental estimate or a sale price. */
export function inputsFromLead(lead: DraftLead): { ok: true; inputs: DraftInputs; meta: DraftMeta } | { ok: false; reason: SkipReason } {
  const price = num(lead.price);
  if (String(lead.price_type ?? '').toLowerCase() !== 'sale' || price === null || price <= 0) return { ok: false, reason: 'no_sale_price' };
  const eligibility = ELIGIBILITY[String(lead.regulation_status ?? '')];
  if (!eligibility) return { ok: false, reason: 'regulation_unknown' };

  const adr = num(lead.estimated_adr);
  const occ = num(lead.estimated_occupancy);
  const rentalNeeded = eligibility !== 'not_eligible';
  if (rentalNeeded && (adr === null || adr < INPUT_LIMITS.adr[0] || occ === null || occ < INPUT_LIMITS.occupancy[0] || occ > INPUT_LIMITS.occupancy[1])) return { ok: false, reason: 'no_rental_estimate' };

  const gross = num(lead.estimated_gross_monthly);
  const net = num(lead.estimated_net_monthly);
  const derived = gross && net !== null && gross > 0 ? Math.round((1 - net / gross) * 100) : null;
  const useDerived = derived !== null && derived >= 20 && derived <= 70;

  const defaulted: DefaultedField[] = ['months', 'ready', 'setup'];
  const notes = ['Sale value is the listing price on the lead; replace it with comparable sales if you have them.'];
  if (rentalNeeded) notes.push('Occupancy and average daily rate are the lead\'s estimates.');
  if (useDerived) notes.push('Operating costs come from the lead\'s estimated gross and net.');
  else defaulted.push('expenseRatio');

  const inputs: DraftInputs = {
    eligibility,
    conditionNote: '',
    conditionalShort: false,
    value: Math.round(price),
    months: DEFAULTS.months,
    occupancy: Math.round(occ ?? 55),
    adr: Math.round(adr ?? 250),
    expenseRatio: useDerived ? derived! : DEFAULTS.expenseRatio,
    setup: DEFAULTS.setup,
    ready: DEFAULTS.ready,
    needsFastSale: false,
    investorBuyer: false,
    trailingNet12m: null,
  };
  return { ok: true, inputs, meta: { source: 'lead_data', defaulted, notes } };
}

export function draftFromLead(lead: DraftLead, now?: Date): DraftResult {
  const r = inputsFromLead(lead);
  if (!r.ok) return r;
  return { ok: true, record: { ...buildFromInputs(r.inputs, now), draft: r.meta }, inputs: r.inputs, meta: r.meta };
}

// ─── Reading inputs sent by a browser ────────────────────────────────────────

const inRange = (n: unknown, [lo, hi]: readonly [number, number]) => typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi;

/** Validates edited inputs. Anything out of range or of the wrong type is rejected with a message naming the field. */
export function parseInputs(raw: unknown): { ok: true; inputs: DraftInputs } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'Inputs are required.' };
  const o = raw as Record<string, unknown>;
  if (o.eligibility !== 'eligible' && o.eligibility !== 'conditional' && o.eligibility !== 'not_eligible') return { ok: false, error: 'Eligibility must be eligible, conditional or not eligible.' };
  for (const key of ['value', 'months', 'occupancy', 'adr', 'expenseRatio', 'setup'] as const) {
    if (!inRange(o[key], INPUT_LIMITS[key])) return { ok: false, error: `${key} must be between ${INPUT_LIMITS[key][0]} and ${INPUT_LIMITS[key][1]}.` };
  }
  for (const key of ['ready', 'needsFastSale', 'investorBuyer', 'conditionalShort'] as const) {
    if (typeof o[key] !== 'boolean') return { ok: false, error: `${key} must be true or false.` };
  }
  if (o.trailingNet12m !== null && !(typeof o.trailingNet12m === 'number' && Number.isFinite(o.trailingNet12m) && Math.abs(o.trailingNet12m) <= 10_000_000)) return { ok: false, error: 'trailingNet12m must be a number or null.' };
  const note = typeof o.conditionNote === 'string' ? o.conditionNote.slice(0, 500) : '';
  return {
    ok: true,
    inputs: {
      eligibility: o.eligibility, conditionNote: note, conditionalShort: o.conditionalShort as boolean, value: o.value as number, months: Math.round(o.months as number),
      occupancy: o.occupancy as number, adr: o.adr as number, expenseRatio: o.expenseRatio as number, setup: o.setup as number, ready: o.ready as boolean,
      needsFastSale: o.needsFastSale as boolean, investorBuyer: o.investorBuyer as boolean, trailingNet12m: (o.trailingNet12m as number | null) ?? null,
    },
  };
}
