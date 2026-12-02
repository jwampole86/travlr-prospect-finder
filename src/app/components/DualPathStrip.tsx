'use client';

import React from 'react';
import Link from 'next/link';
import { buildPathStrip, eligibilityHref, groupEligibility, tileHref, type EligibilityGroup } from '@/lib/dualAnalysis/dashboardSummary';
import type { DualPath } from '@/lib/dualAnalysis/pathRecommendation';
import type { DualPathCounts } from '@/lib/dualAnalysis/dualPathCounts';
import type { RegulationCount } from '@/lib/hooks/useDashboardLeads';

interface Props {
  /** Marketing preview: tiles and chips are not links. */
  preview?: boolean;
  counts: DualPathCounts | null;
  loading: boolean;
  regulationBreakdown: RegulationCount[];
}

const PATH_STYLE: Record<DualPath, string> = {
  sell_earn: 'border-success/40 bg-success/5 hover:border-success/70',
  rent_then_list: 'border-primary/40 bg-primary/5 hover:border-primary/70',
  sell_only: 'border-border bg-card hover:border-primary/40',
  investor_exit: 'border-warning/40 bg-warning-bg hover:border-warning/70',
};

const ELIGIBILITY_DOT: Record<EligibilityGroup, string> = {
  eligible: 'bg-success',
  conditional: 'bg-warning',
  not_eligible: 'bg-danger',
  unknown: 'bg-neutral',
};

/** Paths with no first screen: they depend on facts a lead record does not hold. */
const NEEDS_MORE: Partial<Record<DualPath, string>> = {
  rent_then_list: "Needs the owner's timeline before it can be screened",
};

const pct = (share: number) => `${Math.round(share * 100)}%`;

/** The dual-path outcome of each reviewed lead, and how many leads can be rented short-term at all. Every tile opens the matching lead list. */
/** A link in the app; a plain element in the marketing preview, where there is nothing behind it to open. */
function Anchor({ preview, href, className, children, ...rest }: { preview?: boolean; href: string; className?: string; children: React.ReactNode; 'aria-label'?: string }) {
  return preview ? <div className={className} {...rest}>{children}</div> : <Link href={href} className={className} {...rest}>{children}</Link>;
}

export default function DualPathStrip({ counts, loading, regulationBreakdown, preview = false }: Props) {
  const screened: Partial<Record<DualPath, number>> = counts?.screened ?? {};
  const strip = buildPathStrip(counts?.byPath ?? {}, screened);
  const eligibility = groupEligibility(regulationBreakdown.map(r => ({ status: r.status, count: r.count })));
  const awaiting = counts?.awaitingReview ?? 0;
  const incomeTotal = (counts?.incomeBands ?? []).reduce((sum, b) => sum + b.count, 0);
  const top = strip.items.reduce((a, b) => (b.total > a.total ? b : a), strip.items[0]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
        <div>
          <span className="text-sm font-semibold text-foreground">Dual-Path Outcomes</span>
          <span className="ml-2 text-xs text-muted-foreground">Sale and temporary rental compared, confirmed by a person</span>
        </div>
        {awaiting > 0 && (
          <span className="text-xs font-medium text-warning">{awaiting.toLocaleString()} {awaiting === 1 ? 'analysis' : 'analyses'} awaiting review</span>
        )}
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {strip.items.map(item => (
          <Anchor
            preview={preview}
            key={item.path}
            href={tileHref(item)}
            className={`rounded-xl border p-4 sm:p-5 min-h-[104px] flex flex-col justify-between transition-all active:scale-[0.98] ${PATH_STYLE[item.path]} ${strip.total > 0 && item === top ? 'ring-1 ring-primary/30' : ''}`}
          >
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-muted-foreground">{item.label}</span>
            <div>
              <p className="font-mono-data text-2xl sm:text-3xl font-bold text-foreground leading-none">
                {loading ? <span className="inline-block h-7 w-12 rounded bg-muted animate-pulse" /> : item.total.toLocaleString()}
                {!loading && item.total > 0 && <span className="ml-2 text-sm font-medium text-muted-foreground">{pct(item.share)}</span>}
              </p>
              {!loading && item.total > 0 && (
                <p className="text-[11px] font-medium text-foreground/80 mt-1">
                  {item.count.toLocaleString()} confirmed{item.screened > 0 && <> · {item.screened.toLocaleString()} screened</>}
                </p>
              )}
              <p className="text-[10px] text-muted-foreground mt-1">{!loading && item.total === 0 ? (NEEDS_MORE[item.path] ?? item.hint) : item.hint}</p>
            </div>
          </Anchor>
        ))}
      </div>

      {!loading && strip.confirmedTotal === 0 && (
        <p className="px-1 text-xs text-muted-foreground leading-relaxed">
          Nothing is confirmed yet, so the numbers above come from a first screen of your existing data, which finds{' '}
          {[
            (screened.sell_only ?? 0) > 0 && (
              <span key="so"><Link href="/lead-management?regulation=Prohibited" className="font-medium text-foreground hover:underline">{(screened.sell_only ?? 0).toLocaleString()} leads where short-term rental is not allowed</Link> (Sell only)</span>
            ),
            (screened.sell_earn ?? 0) > 0 && (
              <span key="se"><Link href="/lead-management?regulation=Allowed" className="font-medium text-foreground hover:underline">{(screened.sell_earn ?? 0).toLocaleString()} where it is allowed and an income is estimated</Link> (Sell + Earn candidates)</span>
            ),
            (screened.investor_exit ?? 0) > 0 && (
              <span key="ie"><Link href="/lead-management?operatingRental=true" className="font-medium text-foreground hover:underline">{(screened.investor_exit ?? 0).toLocaleString()} already running as short-term rentals</Link> (Investor exit candidates, to be confirmed with income history)</span>
            ),
          ].filter(Boolean).flatMap((part, i, all) => (i === 0 ? [part] : [i === all.length - 1 ? ' and ' : ', ', part]))}
          {(screened.sell_only ?? 0) + (screened.sell_earn ?? 0) + (screened.investor_exit ?? 0) === 0 && <>nothing to screen yet</>}
          . These are starting points, not recommendations: a lead is counted in a tile once its analysis is reviewed and confirmed by a person.
          <Link href="/welcome#dual-analysis" className="ml-1 text-primary hover:underline">How the analysis works</Link>
        </p>
      )}

      {eligibility.total > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-1" aria-label="Short-term rental eligibility of all leads">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mr-1">Rental eligibility</span>
          {eligibility.items.filter(i => i.count > 0).map(item => (
            <Anchor
              preview={preview}
              key={item.group}
              href={eligibilityHref(item)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground hover:border-primary/40 hover:bg-primary/5 transition-colors"
            >
              <span className={`h-2 w-2 rounded-full ${ELIGIBILITY_DOT[item.group]}`} />
              {item.label}
              <span className="font-mono-data text-muted-foreground">{item.count.toLocaleString()} · {pct(item.share)}</span>
            </Anchor>
          ))}
        </div>
      )}

      {incomeTotal > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-1" aria-label="Estimated annual rental income of leads">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mr-1">Income estimates</span>
          {(counts?.incomeBands ?? []).filter(b => b.count > 0).map(b => (
            <span key={b.id} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground">
              {b.label}
              <span className="font-mono-data text-muted-foreground">{b.count.toLocaleString()}</span>
            </span>
          ))}
          <span className="text-[10px] text-muted-foreground">Market estimates (AirDNA), not income history. Matched against reported history once an owner shares it.</span>
        </div>
      )}
    </div>
  );
}
