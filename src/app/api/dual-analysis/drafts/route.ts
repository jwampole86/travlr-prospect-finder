import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import { SKIP_LABELS, draftFromLead, type DraftLead, type SkipReason } from '@/lib/dualAnalysis/draft';
import { leadColumns } from '@/lib/dualAnalysis/leadDualAnalysis';

const COLUMNS = 'id, price, price_type, regulation_status, estimated_adr, estimated_occupancy, estimated_gross_monthly, estimated_net_monthly';

/**
 * POST { limit?: number (1-200, default 50), state?: "CO" }
 * Drafts dual analyses from lead data for the highest-scoring leads that have none yet, so a person can review them. Only leads with a sale
 * price, researched short-term-rental rules and (where rentals are possible) an ADR and occupancy estimate are drafted; the rest are counted by
 * reason and left alone. Never overwrites an existing analysis and never confirms anything. Admin only.
 */
export async function POST(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const body = (await req.json().catch(() => ({}))) as { limit?: unknown; state?: unknown };
  const limit = Math.min(200, Math.max(1, Math.round(Number(body.limit)) || 50));
  const state = typeof body.state === 'string' ? body.state.trim().toUpperCase() : '';

  let q = ctx.db.from('leads').select(COLUMNS)
    .is('dual_analysis', null).eq('price_type', 'sale').gt('price', 0).in('regulation_status', ['Allowed', 'Restricted', 'Prohibited']).neq('is_synthetic', true);
  if (ctx.orgId) q = q.eq('organization_id', ctx.orgId);
  if (/^[A-Z]{2}$/.test(state)) q = q.eq('state', state);
  const { data, error } = await q.order('prospect_score', { ascending: false, nullsFirst: false }).limit(limit);
  if (error) return fail(error.message, 500);

  const skipped: Partial<Record<SkipReason, number>> = {};
  let created = 0;
  let lost = 0;
  for (const lead of (data ?? []) as DraftLead[]) {
    const draft = draftFromLead(lead);
    if (!draft.ok) { skipped[draft.reason] = (skipped[draft.reason] ?? 0) + 1; continue; }
    // The analysis column must still be empty, so a draft never overwrites one that was made or reviewed in the meantime.
    let update = ctx.db.from('leads').update(leadColumns(draft.record)).eq('id', lead.id).is('dual_analysis', null);
    if (ctx.orgId) update = update.eq('organization_id', ctx.orgId);
    const { data: rows, error: saveError } = await update.select('id');
    if (saveError) return fail(saveError.message, 500, { created });
    if (rows && rows.length > 0) created += 1; else lost += 1;
  }
  return NextResponse.json({
    created, considered: (data ?? []).length, alreadyHandled: lost,
    skipped: Object.entries(skipped).map(([reason, count]) => ({ reason, label: SKIP_LABELS[reason as SkipReason], count })),
  });
}
