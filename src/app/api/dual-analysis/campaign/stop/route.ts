import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import { stopEnrollment } from '@/lib/dualAnalysis/campaignService';

const EVENTS = ['replied', 'call_booked', 'analysis_requested', 'do_not_contact'] as const;

/**
 * POST { leadId, event: "replied" | "call_booked" | "analysis_requested" | "do_not_contact" }
 * Stops every active sequence for a lead and cancels anything still waiting for approval. For what the system cannot see by itself, such as a
 * reply to an email or a call booked by phone. Admin only.
 */
export async function POST(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const body = (await req.json().catch(() => ({}))) as { leadId?: unknown; event?: unknown };
  const leadId = typeof body.leadId === 'string' ? body.leadId : '';
  const event = EVENTS.find((e) => e === body.event);
  if (!leadId || !event) return fail('leadId and a valid event are required.');
  let q = ctx.db.from('campaign_enrollments').select('id').eq('lead_id', leadId).eq('status', 'active');
  if (ctx.orgId) q = q.eq('organization_id', ctx.orgId);
  const { data } = await q;
  for (const row of data ?? []) await stopEnrollment(ctx.db, String(row.id), event);
  return NextResponse.json({ stopped: (data ?? []).length });
}
