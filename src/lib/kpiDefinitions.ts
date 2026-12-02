/**
 * kpiDefinitions.ts — Canonical KPI Metric Contract
 *
 * SINGLE SOURCE OF TRUTH for all Dashboard KPI metrics.
 * Both the Dashboard (useDashboardLeads) and the KPI Monitor (DashboardKPIMonitor)
 * MUST reference these definitions. Never implement the same business logic twice.
 *
 * Canonical terminal stages (valid lead_stage enum): 'Not a Fit', 'Live' * Canonical active pipeline stages:'Contacted', 'Interested', 'Proposal Sent', 'Under Contract'
 * Canonical score field: prospect_score
 * Canonical assignment field: primary_agent_id (NOT agent_name text)
 * Canonical phone field: contact_phone (NOT has_phone cached flag)
 *
 * STR Eligible definition:
 *   The Dashboard card labeled "STR-Eligible" shows regulation_status IN ('Allowed','Restricted')
 *   — i.e. markets where STR operation is potentially legal (Allowed = unrestricted, Restricted = conditional).
 *   This is the "STR_ELIGIBLE" metric. *"Fully Allowed" (regulation_status = 'Allowed' only) is a separate, stricter metric.
 *   The KPI Monitor MUST compare STR_ELIGIBLE against the same Allowed+Restricted definition,
 *   NOT against Allowed-only. Comparing different definitions is a false divergence.
 */

import { createClient } from '@/lib/supabase/client';
import { dualKpiValues, parseDualPathCounts } from '@/lib/dualAnalysis/dualPathCounts';

// ─── Metric IDs ───────────────────────────────────────────────────────────────

export const METRIC_IDS = {
  TOTAL_LEADS: 'TOTAL_LEADS',
  HIGH_PRIORITY: 'HIGH_PRIORITY',
  AVG_SCORE: 'AVG_SCORE',
  ACTION_NEEDED: 'ACTION_NEEDED',
  FULLY_VERIFIED: 'FULLY_VERIFIED',
  PHONE_AVAILABLE: 'PHONE_AVAILABLE',
  UNASSIGNED_PRIORITY: 'UNASSIGNED_PRIORITY',
  ASSIGNED: 'ASSIGNED',
  ACTIVE_PIPELINE: 'ACTIVE_PIPELINE',
  STR_ELIGIBLE: 'STR_ELIGIBLE',
  DUAL_SELL_EARN: 'DUAL_SELL_EARN',
  DUAL_RENT_THEN_LIST: 'DUAL_RENT_THEN_LIST',
  DUAL_SELL_ONLY: 'DUAL_SELL_ONLY',
  DUAL_INVESTOR_EXIT: 'DUAL_INVESTOR_EXIT',
  DUAL_AWAITING_REVIEW: 'DUAL_AWAITING_REVIEW',
  SCREENED_SELL_ONLY: 'SCREENED_SELL_ONLY',
  SCREENED_SELL_EARN: 'SCREENED_SELL_EARN',
  SCREENED_INVESTOR_EXIT: 'SCREENED_INVESTOR_EXIT',
} as const;

export type MetricId = (typeof METRIC_IDS)[keyof typeof METRIC_IDS];

// ─── Canonical Terminal Stages ────────────────────────────────────────────────

/** Valid lead_stage enum terminal values — prospects that are closed/disqualified */
export const TERMINAL_STAGES = ['Not a Fit', 'Live'] as const;

/** Valid lead_stage enum active pipeline values — in-progress, past New Lead */
export const ACTIVE_PIPELINE_STAGES = [
  'Contacted',
  'Interested',
  'Proposal Sent',
  'Under Contract',
] as const;

/** High Priority score threshold */
export const HIGH_PRIORITY_SCORE_THRESHOLD = 75;
/** Action Needed is lower than High Priority: the calibrated model rarely scores real leads above ~72. */
export const ACTION_NEEDED_SCORE_THRESHOLD = 70;

// ─── Metric Definitions ───────────────────────────────────────────────────────

export interface KpiMetricDefinition {
  metricId: MetricId;
  label: string;
  description: string;
  /** Human-readable canonical definition for display in KPI Monitor */
  canonicalDefinition: string;
  /** Tolerance: divergence beyond this triggers a warning */
  tolerance: number;
  /** Click-through filter URL for Lead Management */
  clickThroughFilter: string;
}

export const KPI_METRIC_DEFINITIONS: Record<MetricId, KpiMetricDefinition> = {
  TOTAL_LEADS: {
    metricId: 'TOTAL_LEADS',
    label: 'Total Leads',
    description: 'All real (non-synthetic) prospects in the database',
    canonicalDefinition: 'COUNT(DISTINCT id) WHERE is_synthetic IS NOT TRUE',
    tolerance: 5,
    clickThroughFilter: '/lead-management',
  },
  HIGH_PRIORITY: {
    metricId: 'HIGH_PRIORITY',
    label: 'High Priority',
    description: 'Prospects with score ≥ 75 that are not in terminal stages',
    canonicalDefinition: `prospect_score >= ${HIGH_PRIORITY_SCORE_THRESHOLD} AND stage NOT IN (${TERMINAL_STAGES.map(s => `'${s}'`).join(', ')})`,
    tolerance: 10,
    clickThroughFilter: `/lead-management?scoreMin=${HIGH_PRIORITY_SCORE_THRESHOLD}&excludeTerminal=true`,
  },
  AVG_SCORE: {
    metricId: 'AVG_SCORE',
    label: 'Avg Score',
    description: 'Average prospect_score over all real prospects with score > 0',
    canonicalDefinition: 'ROUND(AVG(prospect_score)) WHERE is_synthetic IS NOT TRUE AND prospect_score > 0 — server-side via get_canonical_avg_score RPC (full population, no row cap, no joins, one row per lead)',
    // Tolerance of 1: the Dashboard's displayed avg is a snapshot from its last
    // fetch, while the KPI Monitor re-queries live. Over a 160k+ row population,
    // ongoing score recalculation can tip ROUND(AVG(...)) by exactly 1 point
    // between the two fetch times with no underlying bug — that is expected
    // drift, not a divergence. A gap of 2+ still flags as a real issue.
    tolerance: 1,
    clickThroughFilter: '/tools',
  },
  ACTION_NEEDED: {
    metricId: 'ACTION_NEEDED',
    label: 'Action Needed',
    description: 'High-score prospects not yet contacted (New Lead stage)',
    canonicalDefinition: `prospect_score >= ${ACTION_NEEDED_SCORE_THRESHOLD} AND stage = 'New Lead'`,
    tolerance: 10,
    // actionNeeded=true maps to stage=New Lead + score>=ACTION_NEEDED_SCORE_THRESHOLD (70).
    // High Priority keeps its own 75 threshold.
    clickThroughFilter: `/lead-management?actionNeeded=true`,
  },
  FULLY_VERIFIED: {
    metricId: 'FULLY_VERIFIED',
    label: 'Fully Verified',
    description: 'Prospects with verified owner, address, and phone number',
    canonicalDefinition: 'verified_owner=true AND verified_address IS NOT NULL/empty AND verified_number=true',
    tolerance: 2,
    clickThroughFilter: '/lead-management?view=verified-priority&verifiedOnly=true',
  },
  PHONE_AVAILABLE: {
    metricId: 'PHONE_AVAILABLE',
    label: 'Phone Available',
    description: 'Prospects with a non-empty contact_phone (canonical phone field)',
    canonicalDefinition: 'contact_phone IS NOT NULL AND contact_phone <> \'\'',
    tolerance: 2,
    clickThroughFilter: '/lead-management?phoneAvailableOnly=true',
  },
  UNASSIGNED_PRIORITY: {
    metricId: 'UNASSIGNED_PRIORITY',
    label: 'Unassigned Priority',
    description: 'High Priority prospects with no agent assigned (primary_agent_id IS NULL)',
    canonicalDefinition: `prospect_score >= ${HIGH_PRIORITY_SCORE_THRESHOLD} AND stage NOT IN (${TERMINAL_STAGES.map(s => `'${s}'`).join(', ')}) AND primary_agent_id IS NULL`,
    tolerance: 5,
    clickThroughFilter: `/lead-management?scoreMin=${HIGH_PRIORITY_SCORE_THRESHOLD}&excludeTerminal=true&assignmentStatus=unassigned`,
  },
  ASSIGNED: {
    metricId: 'ASSIGNED',
    label: 'Assigned',
    description: 'Prospects with a primary agent assigned (primary_agent_id IS NOT NULL)',
    canonicalDefinition: 'primary_agent_id IS NOT NULL',
    tolerance: 10,
    clickThroughFilter: '/lead-management?assignmentStatus=assigned',
  },
  ACTIVE_PIPELINE: {
    metricId: 'ACTIVE_PIPELINE',
    label: 'Active Pipeline',
    description: 'Prospects in active in-progress stages (past New Lead, not terminal). Only advances via real authorized outreach events.',
    canonicalDefinition: `stage IN (${ACTIVE_PIPELINE_STAGES.map(s => `'${s}'`).join(', ')}) — requires real outreach event (call, SMS, email, appointment, proposal, contract)`,
    tolerance: 5,
    clickThroughFilter: `/lead-management?stages=${ACTIVE_PIPELINE_STAGES.map(s => encodeURIComponent(s)).join('&stages=')}`,
  },
  STR_ELIGIBLE: {
    metricId: 'STR_ELIGIBLE',
    label: 'STR-Eligible',
    description: 'Prospects in markets where STR operation is potentially legal (Allowed or Restricted)',
    canonicalDefinition: "regulation_status IN ('Allowed', 'Restricted')",
    // Tolerance of 20 was sized for when this metric sat in the low thousands.
    // It now runs in the tens of thousands (AI-assisted regulation research
    // reclassifies large batches of leads at once, and live source syncs keep
    // adding new ones continuously), so 20 flagged false "critical divergence"
    // alerts from completely normal background drift between the Dashboard's
    // displayed snapshot and a fresh canonical query. Scaled up proportionally.
    tolerance: 250,
    clickThroughFilter: '/lead-management?regulation=Allowed&regulation=Restricted',
  },
  DUAL_SELL_EARN: {
    metricId: 'DUAL_SELL_EARN',
    label: 'Dual Path: Sell + Earn',
    description: 'Leads whose Sell + Earn path a person has reviewed and confirmed',
    canonicalDefinition: "dual_path = 'sell_earn' (set only when a person confirms the analysis) — get_dual_path_counts RPC",
    tolerance: 1,
    clickThroughFilter: '/lead-management?dualPath=sell_earn',
  },
  DUAL_RENT_THEN_LIST: {
    metricId: 'DUAL_RENT_THEN_LIST',
    label: 'Dual Path: Rent while preparing',
    description: 'Leads whose Rent while preparing to list path a person has reviewed and confirmed',
    canonicalDefinition: "dual_path = 'rent_then_list' — get_dual_path_counts RPC",
    tolerance: 1,
    clickThroughFilter: '/lead-management?dualPath=rent_then_list',
  },
  DUAL_SELL_ONLY: {
    metricId: 'DUAL_SELL_ONLY',
    label: 'Dual Path: Sell only',
    description: 'Leads whose Sell only path a person has reviewed and confirmed',
    canonicalDefinition: "dual_path = 'sell_only' — get_dual_path_counts RPC",
    tolerance: 1,
    clickThroughFilter: '/lead-management?dualPath=sell_only',
  },
  DUAL_INVESTOR_EXIT: {
    metricId: 'DUAL_INVESTOR_EXIT',
    label: 'Dual Path: Investor exit',
    description: 'Leads whose Investor exit path a person has reviewed and confirmed',
    canonicalDefinition: "dual_path = 'investor_exit' — get_dual_path_counts RPC",
    tolerance: 1,
    clickThroughFilter: '/lead-management?dualPath=investor_exit',
  },
  DUAL_AWAITING_REVIEW: {
    metricId: 'DUAL_AWAITING_REVIEW',
    label: 'Dual Analyses Awaiting Review',
    description: 'Leads with a saved dual analysis that no person has confirmed yet',
    canonicalDefinition: 'dual_analysis IS NOT NULL AND dual_path IS NULL — get_dual_path_counts RPC',
    tolerance: 2,
    clickThroughFilter: '/lead-management',
  },
  SCREENED_SELL_ONLY: {
    metricId: 'SCREENED_SELL_ONLY',
    label: 'Screened: Sell only',
    description: 'Leads with no confirmed path where short-term rental is Prohibited (a first screen, not a recommendation)',
    canonicalDefinition: "dual_path IS NULL AND regulation_status = 'Prohibited' — get_dual_path_counts RPC",
    // Sized like STR-Eligible: regulation research reclassifies large batches of leads between checks.
    tolerance: 250,
    clickThroughFilter: '/lead-management?regulation=Prohibited',
  },
  SCREENED_SELL_EARN: {
    metricId: 'SCREENED_SELL_EARN',
    label: 'Screened: Sell + Earn candidates',
    description: 'Leads with no confirmed path where short-term rental is Allowed and a net income is estimated (a first screen, not a recommendation)',
    canonicalDefinition: "dual_path IS NULL AND regulation_status = 'Allowed' AND estimated_net_monthly > 0 — get_dual_path_counts RPC",
    tolerance: 250,
    clickThroughFilter: '/lead-management?regulation=Allowed',
  },
  SCREENED_INVESTOR_EXIT: {
    metricId: 'SCREENED_INVESTOR_EXIT',
    label: 'Screened: Investor exit candidates',
    description: 'Leads with no confirmed path, not Prohibited, known to run as a short-term rental or with 6+ months of positive reported income (a first screen, not a recommendation)',
    canonicalDefinition: "dual_path IS NULL AND regulation_status IS DISTINCT FROM 'Prohibited' AND (existing_platforms non-empty OR income_history.months >= 6 with positive income) — get_dual_path_counts RPC",
    tolerance: 5,
    clickThroughFilter: '/lead-management?operatingRental=true',
  },
};

// ─── Canonical DB Query Functions ─────────────────────────────────────────────

/**
 * High Priority base scope — shared by HIGH_PRIORITY and UNASSIGNED_PRIORITY.
 * Both metrics build from this same base. Never duplicate this logic.
 *
 * Returns a Supabase query builder with the high-priority filters applied.
 * Caller adds additional filters (e.g. primary_agent_id IS NULL for unassigned).
 */
export function applyHighPriorityBaseScope(
  query: any,
  pState?: string | null
) {
  let q = query
    .or('is_synthetic.is.null,is_synthetic.eq.false')
    .gte('prospect_score', HIGH_PRIORITY_SCORE_THRESHOLD)
    .not('stage', 'in', `(${TERMINAL_STAGES.map(s => `"${s}"`).join(',')})`);

  if (pState && pState !== 'all') {
    q = q.eq('state', pState);
  }
  return q;
}

async function withRetry<T>(operation: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt === attempts - 1) break;
      await new Promise(resolve => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }
  // Rethrow the original error as-is — wrapping it in `new Error(String(lastError))`
  // previously destroyed Postgrest error objects (message/details/hint/code),
  // collapsing them to the useless literal string "[object Object]".
  throw lastError;
}

/** Extracts a readable message from an Error or a Postgrest-style error object ({message, details, hint, code}). */
function describeError(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === 'object') {
    const e = err as Record<string, unknown>;
    const parts = [e.message, e.details, e.hint, e.code].filter(Boolean);
    if (parts.length) return parts.join(' | ');
    try {
      return JSON.stringify(err);
    } catch {
      return String(err);
    }
  }
  return String(err);
}

/**
 * Run all canonical KPI DB counts in parallel.
 * Used by the KPI Monitor to validate Dashboard values.
 * Returns the same metric IDs as the Dashboard RPC.
 *
 * IMPORTANT: This uses the EXACT same definitions as get_dashboard_summary RPC.
 * If you change a definition here, update the RPC migration too.
 *
 * AVG_SCORE ROOT CAUSE FIX (20260906000000):
 *   Previous version used .select('prospect_score') via PostgREST which returns
 *   at most 1000 rows by default. Client-side average of 1000 rows ≠ true average
 *   of 5,897 rows → biased sample → KPI Monitor showed 96 while Dashboard (RPC)
 *   correctly showed 93.
 *   Fix: AVG_SCORE now calls get_canonical_avg_score() RPC which executes
 *   AVG() server-side over the FULL population — same logic as get_dashboard_summary.
 *
 * AVG_SCORE DIVERGENCE FIX (20260906010000):
 *   Dashboard showed 96, DB showed 76. Both RPCs use identical logic:
 *   ROUND(AVG(prospect_score)) WHERE is_synthetic IS NOT TRUE AND prospect_score > 0.
 *   Root cause: Dashboard was displaying a stale cached value from before score
 *   data changed. The fallback path in useDashboardLeads also used .limit(100)
 *   which produced a biased sample. Both are now fixed.
 *   Tolerance reduced to 0 — both sides must return the same integer value.
 *
 * RLS FALSE-DIVERGENCE FIX (20261006000000):
 *   Total Leads/High Priority/Action Needed/Unassigned Priority/STR-Eligible all
 *   showed Dashboard > DB Count by a consistent margin. Root cause: this function
 *   used plain supabase-js .select(..., {count:'exact'}) queries through PostgREST,
 *   which ARE subject to the portfolio-scoped RLS policy on public.leads. Any
 *   session not recognized as unrestricted admin undercounts vs. the Dashboard,
 *   whose get_dashboard_summary RPC is SECURITY DEFINER and bypasses RLS entirely.
 *   Fix: all counts (and AVG_SCORE) now come from get_canonical_kpi_counts() /
 *   get_canonical_avg_score() — SECURITY DEFINER RPCs that bypass RLS the same
 *   way the Dashboard RPC does, so both sides compare the same unrestricted
 *   population.
 */
export async function fetchCanonicalKpiCounts(
  pState?: string | null
): Promise<Record<MetricId, number> & { error?: string }> {
  const supabase = createClient();
  const ps = pState && pState !== 'all' ? pState : 'all';

  try {
    // The dual-path counts are fetched separately: if that RPC is missing, only those metrics report a failure.
    const dualPromise = supabase.rpc('get_dual_path_counts', { p_state: ps }).then(r => (r.error ? null : parseDualPathCounts(r.data)), () => null);
    const [countsRes, avgScoreRes] = await withRetry(async () => {
      const responses = await Promise.all([
        supabase.rpc('get_canonical_kpi_counts', { p_state: ps }),
        supabase.rpc('get_canonical_avg_score', { p_state: ps }),
      ]);
      const failedResponse = responses.find(response => response.error);
      if (failedResponse?.error) throw failedResponse.error;
      return responses;
    });
    const dual = await dualPromise;
    const dualValues = dual ? dualKpiValues(dual) : null;

    const counts = (countsRes.data ?? {}) as Record<string, number>;
    const avgScoreBody = (avgScoreRes.data ?? {}) as Record<string, number>;

    const safeCount = (value: number | undefined, metricId: string): number => {
      if (countsRes.error || value === undefined || value === null) {
        console.error(`[fetchCanonicalKpiCounts] ${metricId} missing from get_canonical_kpi_counts response`);
        return -1; // -1 signals a query failure (not a real zero)
      }
      return Number(value);
    };

    const canonicalAvgScore = avgScoreRes.error
      ? -1
      : Number(avgScoreBody.avg_score ?? 0);

    return {
      TOTAL_LEADS: safeCount(counts.total_leads, 'TOTAL_LEADS'),
      HIGH_PRIORITY: safeCount(counts.high_priority, 'HIGH_PRIORITY'),
      AVG_SCORE: canonicalAvgScore,
      ACTION_NEEDED: safeCount(counts.action_needed, 'ACTION_NEEDED'),
      FULLY_VERIFIED: safeCount(counts.fully_verified, 'FULLY_VERIFIED'),
      PHONE_AVAILABLE: safeCount(counts.phone_available, 'PHONE_AVAILABLE'),
      UNASSIGNED_PRIORITY: safeCount(counts.unassigned_priority, 'UNASSIGNED_PRIORITY'),
      ASSIGNED: safeCount(counts.assigned, 'ASSIGNED'),
      ACTIVE_PIPELINE: safeCount(counts.active_pipeline, 'ACTIVE_PIPELINE'),
      STR_ELIGIBLE: safeCount(counts.str_eligible, 'STR_ELIGIBLE'),
      DUAL_SELL_EARN: dualValues?.dualSellEarn ?? -1,
      DUAL_RENT_THEN_LIST: dualValues?.dualRentThenList ?? -1,
      DUAL_SELL_ONLY: dualValues?.dualSellOnly ?? -1,
      DUAL_INVESTOR_EXIT: dualValues?.dualInvestorExit ?? -1,
      DUAL_AWAITING_REVIEW: dualValues?.dualAwaitingReview ?? -1,
      SCREENED_SELL_ONLY: dualValues?.screenedSellOnly ?? -1,
      SCREENED_SELL_EARN: dualValues?.screenedSellEarn ?? -1,
      SCREENED_INVESTOR_EXIT: dualValues?.screenedInvestorExit ?? -1,
    };
  } catch (err) {
    const msg = describeError(err);
    console.error('[fetchCanonicalKpiCounts] fatal error:', msg);
    return {
      TOTAL_LEADS: -1,
      HIGH_PRIORITY: -1,
      AVG_SCORE: -1,
      ACTION_NEEDED: -1,
      FULLY_VERIFIED: -1,
      PHONE_AVAILABLE: -1,
      UNASSIGNED_PRIORITY: -1,
      ASSIGNED: -1,
      ACTIVE_PIPELINE: -1,
      STR_ELIGIBLE: -1,
      DUAL_SELL_EARN: -1,
      DUAL_RENT_THEN_LIST: -1,
      DUAL_SELL_ONLY: -1,
      DUAL_INVESTOR_EXIT: -1,
      DUAL_AWAITING_REVIEW: -1,
      SCREENED_SELL_ONLY: -1,
      SCREENED_SELL_EARN: -1,
      SCREENED_INVESTOR_EXIT: -1,
      error: msg,
    };
  }
}

/**
 * Validate a raw metric value from the Dashboard API response.
 * Returns the validated number, or throws a descriptive error if invalid.
 *
 * Rules:
 * - Must exist (not undefined/null)
 * - Must be numeric
 * - Must be finite
 * - Must be >= 0
 *
 * A failed/missing metric MUST show DATA ERROR, not coerce to 0.
 */
export function validateMetricValue(
  value: unknown,
  metricId: string
): { value: number; error: null } | { value: null; error: string } {
  if (value === undefined || value === null) {
    return { value: null, error: `MISSING_METRIC_FIELD: ${metricId} is undefined/null in API response` };
  }
  const n = Number(value);
  if (!isFinite(n)) {
    return { value: null, error: `INVALID_METRIC_VALUE: ${metricId} = ${String(value)} is not finite` };
  }
  if (n < 0) {
    return { value: null, error: `INVALID_METRIC_VALUE: ${metricId} = ${n} is negative` };
  }
  return { value: n, error: null };
}

/**
 * Safely extract a metric from the RPC summary response.
 * Returns { value, error } — never coerces undefined to 0.
 *
 * If the RPC field is missing, returns an error string instead of 0.
 * The caller decides whether to show DATA ERROR or fall back.
 */
export function extractRpcMetric(
  summary: Record<string, unknown> | null,
  field: string,
  metricId: string
): { value: number; error: null } | { value: null; error: string } {
  if (!summary) {
    return { value: null, error: `MISSING_RPC_RESPONSE: get_dashboard_summary returned null for ${metricId}` };
  }
  const raw = summary[field];
  return validateMetricValue(raw, metricId);
}
