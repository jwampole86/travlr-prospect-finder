'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { PATH_ORDER } from '@/lib/dualAnalysis/dashboardSummary';
import type { DualPath } from '@/lib/dualAnalysis/pathRecommendation';

export interface DualPathCounts {
  /** Leads per confirmed path. */
  byPath: Partial<Record<DualPath, number>>;
  /** Leads with a dual analysis that a person has not confirmed yet. */
  awaitingReview: number;
  /** A first screen from data every lead already has, for leads with no confirmed path. Not a recommendation. */
  screened: { sell_only: number; sell_earn: number };
}

/** Counts of confirmed dual-analysis paths, for the dashboard. Independent of the other dashboard queries, so a failure only hides this strip. */
export function useDualPathCounts(portfolioState: string | undefined, enabled: boolean) {
  const [counts, setCounts] = useState<DualPathCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const supabase = createClient();
    const base = () => {
      let q = supabase.from('leads').select('*', { count: 'exact', head: true }).or('is_synthetic.is.null,is_synthetic.eq.false');
      if (portfolioState && portfolioState !== 'all') q = q.eq('state', portfolioState);
      return q;
    };
    setLoading(true);
    Promise.all([
      ...PATH_ORDER.map(path => base().eq('dual_path', path)),
      base().not('dual_analysis', 'is', null).is('dual_path', null),
      // Rental not allowed: the rules point to Sell only. Rental allowed with an estimated net income: a Sell + Earn candidate.
      base().is('dual_path', null).eq('regulation_status', 'Prohibited'),
      base().is('dual_path', null).eq('regulation_status', 'Allowed').gt('estimated_net_monthly', 0),
    ]).then(results => {
      if (cancelled) return;
      if (results.some(r => r.error)) { setError(true); setLoading(false); return; }
      const byPath: Partial<Record<DualPath, number>> = {};
      PATH_ORDER.forEach((path, i) => { byPath[path] = results[i].count ?? 0; });
      setCounts({
        byPath,
        awaitingReview: results[PATH_ORDER.length].count ?? 0,
        screened: { sell_only: results[PATH_ORDER.length + 1].count ?? 0, sell_earn: results[PATH_ORDER.length + 2].count ?? 0 },
      });
      setError(false);
      setLoading(false);
    }).catch(() => { if (!cancelled) { setError(true); setLoading(false); } });
    return () => { cancelled = true; };
  }, [portfolioState, enabled, tick]);

  const refresh = useCallback(() => setTick(t => t + 1), []);
  return { counts, loading, error, refresh };
}
