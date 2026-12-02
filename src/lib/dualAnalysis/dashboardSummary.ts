import { PATH_LABELS } from './leadDualAnalysis';
import type { DualPath } from './pathRecommendation';

/** Display order and one-line meaning of each path on the dashboard. */
export const PATH_ORDER: DualPath[] = ['sell_earn', 'rent_then_list', 'sell_only', 'investor_exit'];

export const PATH_HINTS: Record<DualPath, string> = {
  sell_earn: 'Eligible, ready, net positive during the sale window',
  rent_then_list: 'Bookings first, listing later',
  sell_only: 'Rental not eligible or not worth it',
  investor_exit: 'Sell as an income-producing property',
};

export interface PathItem { path: DualPath; label: string; hint: string; count: number; share: number }

/** Counts and shares of the leads whose path a person has confirmed. Share is 0 when there are none. */
export function buildPathStrip(counts: Partial<Record<DualPath, number>>): { total: number; items: PathItem[] } {
  const total = PATH_ORDER.reduce((sum, p) => sum + (counts[p] ?? 0), 0);
  return {
    total,
    items: PATH_ORDER.map(path => {
      const count = counts[path] ?? 0;
      return { path, label: PATH_LABELS[path], hint: PATH_HINTS[path], count, share: total > 0 ? count / total : 0 };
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
