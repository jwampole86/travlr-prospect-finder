import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import { enrollLeads, pickLeadsToEnroll } from '@/lib/dualAnalysis/campaignService';

/**
 * POST { sequence: "seq1" | "seq2", leadIds?: string[] (up to 200), pick?: { limit: 1-100, state?: "CO" } }
 * Enrolls leads in a launch sequence. Give leadIds, or let `pick` choose the highest-scoring eligible leads. Leads that are unsubscribed, have no
 * email, are already enrolled, or (for sequence 2) have no confirmed analysis are skipped and counted. Enrolling sends nothing: it only makes the
 * lead eligible for the scheduler to queue messages for approval. Admin only.
 */
export async function POST(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const body = (await req.json().catch(() => ({}))) as { sequence?: unknown; leadIds?: unknown; pick?: { limit?: unknown; state?: unknown } };
  if (body.sequence !== 'seq1' && body.sequence !== 'seq2') return fail('sequence must be seq1 or seq2. Sequence 3 (agents) is sent from the Partners tab.');
  let leadIds: string[] = [];
  if (Array.isArray(body.leadIds)) {
    leadIds = body.leadIds.filter((v): v is string => typeof v === 'string' && v.length > 0);
    if (leadIds.length === 0 || leadIds.length > 200) return fail('Give between 1 and 200 lead ids.');
  } else if (body.pick) {
    const limit = Math.round(Number(body.pick.limit));
    if (!(limit >= 1 && limit <= 100)) return fail('pick.limit must be between 1 and 100.');
    leadIds = await pickLeadsToEnroll(ctx.db, { orgId: ctx.orgId, sequence: body.sequence, limit, state: typeof body.pick.state === 'string' ? body.pick.state.trim().toUpperCase() : undefined });
  } else return fail('Give leadIds or pick.');
  if (leadIds.length === 0) return NextResponse.json({ enrolled: 0, alreadyEnrolled: 0, skipped: [], note: 'No eligible leads found.' });
  try {
    return NextResponse.json(await enrollLeads(ctx.db, { orgId: ctx.orgId, sequence: body.sequence, leadIds, by: String(ctx.actor.user.email || ctx.actor.user.id) }));
  } catch (e) { return fail(e instanceof Error ? e.message : 'Enrollment failed.', 500); }
}
