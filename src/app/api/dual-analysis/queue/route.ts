import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import type { DualAnalysisRecord } from '@/lib/dualAnalysis/leadDualAnalysis';
import { inputsFromRecord } from '@/lib/dualAnalysis/draft';

const COLUMNS = 'id, street_address, address, city, state, zip, beds, baths, price, prospect_score, regulation_status, dual_analysis';

/**
 * GET ?limit=25&offset=0&state=CO
 * The review queue: leads that have a drafted dual analysis no one has confirmed yet, highest prospect score first. Admin only. Also returns the
 * number awaiting review and the number already confirmed, for the screen header.
 */
export async function GET(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const p = req.nextUrl.searchParams;
  const limit = Math.min(50, Math.max(1, Number(p.get('limit')) || 25));
  const offset = Math.max(0, Number(p.get('offset')) || 0);
  const state = (p.get('state') ?? '').trim().toUpperCase();

  let q = ctx.db.from('leads').select(COLUMNS, { count: 'exact' }).not('dual_analysis', 'is', null).is('dual_path', null).neq('is_synthetic', true);
  if (ctx.orgId) q = q.eq('organization_id', ctx.orgId);
  if (/^[A-Z]{2}$/.test(state)) q = q.eq('state', state);
  const { data, count, error } = await q.order('prospect_score', { ascending: false, nullsFirst: false }).range(offset, offset + limit - 1);
  if (error) return fail(error.message, 500);

  let confirmed = ctx.db.from('leads').select('id', { count: 'exact', head: true }).not('dual_path', 'is', null);
  if (ctx.orgId) confirmed = confirmed.eq('organization_id', ctx.orgId);
  const { count: confirmedCount } = await confirmed;

  const items = (data ?? []).map((row) => {
    const record = row.dual_analysis as DualAnalysisRecord;
    return {
      id: row.id as string,
      address: [row.street_address ?? row.address, row.city, row.state].filter(Boolean).join(', '),
      state: row.state as string | null, beds: row.beds as number | null, baths: row.baths as number | null, price: row.price as number | null,
      score: row.prospect_score as number | null, regulation: row.regulation_status as string | null,
      record, inputs: inputsFromRecord(record),
    };
  });
  return NextResponse.json({ items, awaiting: count ?? 0, confirmed: confirmedCount ?? 0, limit, offset }, { headers: { 'cache-control': 'no-store' } });
}
