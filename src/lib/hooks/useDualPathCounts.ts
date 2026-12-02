'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { parseDualPathCounts, type DualPathCounts } from '@/lib/dualAnalysis/dualPathCounts';

export type { DualPathCounts };

/** Counts of confirmed dual-analysis paths, for the dashboard. Independent of the other dashboard queries, so a failure only hides this strip. */
export function useDualPathCounts(portfolioState: string | undefined, enabled: boolean) {
  const [counts, setCounts] = useState<DualPathCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    // An RPC, not browser count queries: row-level security on leads would cut those down to the signed-in user's own rows.
    createClient().rpc('get_dual_path_counts', { p_state: portfolioState && portfolioState !== 'all' ? portfolioState : 'all' })
      .then(({ data, error: rpcError }) => {
        if (cancelled) return;
        const parsed = rpcError ? null : parseDualPathCounts(data);
        setCounts(parsed);
        setError(parsed === null);
        setLoading(false);
      }, () => { if (!cancelled) { setError(true); setLoading(false); } });
    return () => { cancelled = true; };
  }, [portfolioState, enabled, tick]);

  const refresh = useCallback(() => setTick(t => t + 1), []);
  return { counts, loading, error, refresh };
}
