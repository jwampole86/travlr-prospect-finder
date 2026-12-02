import { PATH_LABELS } from './leadDualAnalysis';
import type { DualPath } from './pathRecommendation';

/** Display order and one-line meaning of each path on the dashboard. */
export const PATH_ORDER: DualPath[] = ['sell_earn', 'rent_then_list', 'sell_only', 'investor_exit'];

export const PATH_HINTS: Record<DualPath, string> = {
  sell_earn: 'Eligible, ready, net positive during the sale window',
  rent_then_list: 'Bookings first, listing later',
  sell_only: 'Rental not eligible or not worth it',
  investor_exit: 'Sell as an income-producing property; income history confirms it',
};

export interface PathItem {
  path: DualPath; label: string; hint: string;
  /** Leads whose path a person confirmed. */
  count: number;
  /** Leads with no confirmed path that a first screen of existing data places here. */
  screened: number;
  /** count + screened: the number shown large on the tile. */
  total: number;
  /** Share of all leads placed on a path, confirmed or screened. */
  share: number;
}

/**
 * The four paths with confirmed counts and screened counts side by side. The headline number is confirmed + screened, so the strip is not empty
 * before anything is reviewed; the two parts are kept apart so the tile can say how many a person has actually confirmed.
 * `total` on the result is the confirmed total only. Share is of everything placed on a path. Screened leads are not counted twice.
 */
export function buildPathStrip(
  counts: Partial<Record<DualPath, number>>,
  screened: Partial<Record<DualPath, number>> = {}
): { total: number; confirmedTotal: number; items: PathItem[] } {
  const confirmedTotal = PATH_ORDER.reduce((sum, p) => sum + (counts[p] ?? 0), 0);
  const total = PATH_ORDER.reduce((sum, p) => sum + (counts[p] ?? 0) + (screened[p] ?? 0), 0);
  return {
    total,
    confirmedTotal,
    items: PATH_ORDER.map(path => {
      const count = counts[path] ?? 0;
      const s = screened[path] ?? 0;
      return { path, label: PATH_LABELS[path], hint: PATH_HINTS[path], count, screened: s, total: count + s, share: total > 0 ? (count + s) / total : 0 };
    }),
  };
}

export type EligibilityGroup = 'eligible' | 'conditional' | 'not_eligible' | 'unknown';

export const ELIGIBILITY_LABELS: Record<EligibilityGroup, string> = {
  eligible: 'Eligible',
  conditional: 'Restricted or conditional',
  not_eligible: 'Not eligible',
  unknown: 'Unknown',
};

/** Stored regulation_status values (both spellings in use) by what they mean for a short-term rental. */
const GROUP_OF: Record<string, EligibilityGroup> = {
  Allowed: 'eligible', ALLOWED: 'eligible',
  Restricted: 'conditional', RESTRICTED: 'conditional', ALLOWED_WITH_REQUIREMENTS: 'conditional',
  PERMIT_REQUIRED: 'conditional', 'Permit Required': 'conditional',
  PRIMARY_RESIDENCE_REQUIRED: 'conditional', 'Primary Residence Required': 'conditional',
  REVIEW_REQUIRED: 'conditional', 'Review Required': 'conditional',
  Prohibited: 'not_eligible', PROHIBITED: 'not_eligible',
};

const GROUP_ORDER: EligibilityGroup[] = ['eligible', 'conditional', 'not_eligible', 'unknown'];

export interface EligibilityItem {
  group: EligibilityGroup;
  label: string;
  count: number;
  share: number;
  /** The stored statuses behind this group that exist in the data, for a lead-list filter link. */
  statuses: string[];
}

export function groupEligibility(rows: Array<{ status: string; count: number }>): { total: number; items: EligibilityItem[] } {
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  const byGroup = new Map<EligibilityGroup, { count: number; statuses: Set<string> }>();
  for (const r of rows) {
    const group = GROUP_OF[r.status] ?? 'unknown';
    const entry = byGroup.get(group) ?? { count: 0, statuses: new Set<string>() };
    entry.count += r.count;
    if (r.status && r.status !== 'null') entry.statuses.add(r.status);
    byGroup.set(group, entry);
  }
  return {
    total,
    items: GROUP_ORDER.map(group => {
      const e = byGroup.get(group);
      const count = e?.count ?? 0;
      return { group, label: ELIGIBILITY_LABELS[group], count, share: total > 0 ? count / total : 0, statuses: [...(e?.statuses ?? [])] };
    }),
  };
}

/** Lead list link for a group; empty when nothing can be filtered on. */
export function eligibilityHref(item: EligibilityItem): string {
  const statuses = item.group === 'unknown' && item.statuses.length === 0 ? ['Unknown'] : item.statuses;
  return `/lead-management?${statuses.map(s => `regulation=${encodeURIComponent(s)}`).join('&')}`;
}

export const pathHref = (path: DualPath) => `/lead-management?dualPath=${path}`;

/** Where a tile opens: the confirmed leads once there are any, otherwise the screened leads that put the number there. */
export function tileHref(item: PathItem): string {
  if (item.count === 0 && item.screened > 0) {
    if (item.path === 'sell_only') return '/lead-management?regulation=Prohibited';
    if (item.path === 'sell_earn') return '/lead-management?regulation=Allowed';
    if (item.path === 'investor_exit') return '/lead-management?operatingRental=true';
  }
  return pathHref(item.path);
}
