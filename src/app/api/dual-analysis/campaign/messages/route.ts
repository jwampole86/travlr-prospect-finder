import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import { approveBatch, approveMessage, skipMessage } from '@/lib/dualAnalysis/campaignService';

const STATUSES = ['pending_approval', 'blocked', 'sent', 'failed', 'skipped'] as const;

/**
 * GET ?status=pending_approval&limit=50
 * The message queue and log, with the lead's address for display, and counts for every status. Admin only.
 */
export async function GET(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const p = req.nextUrl.searchParams;
  const status = STATUSES.find((s) => s === p.get('status')) ?? 'pending_approval';
  const limit = Math.min(100, Math.max(1, Number(p.get('limit')) || 50));

  let q = ctx.db.from('campaign_messages').select('id, lead_id, step_id, variant, channel, campaign_name, status, subject, body, reasons, due_at, decided_by, decided_at, sent_at').eq('status', status);
  if (ctx.orgId) q = q.eq('organization_id', ctx.orgId);
  const { data, error } = await q.order(status === 'pending_approval' ? 'due_at' : 'decided_at', { ascending: status === 'pending_approval', nullsFirst: false }).limit(limit);
  if (error) return fail(error.message, 500);

  const leadIds = [...new Set((data ?? []).map((m) => String(m.lead_id)))];
  const addresses = new Map<string, string>();
  if (leadIds.length > 0) {
    const { data: leads } = await ctx.db.from('leads').select('id, street_address, address, city, state').in('id', leadIds);
    for (const l of leads ?? []) addresses.set(String(l.id), [l.street_address ?? l.address, l.city, l.state].filter(Boolean).join(', '));
  }

  const counts: Record<string, number> = {};
  for (const s of STATUSES) {
    let c = ctx.db.from('campaign_messages').select('id', { count: 'exact', head: true }).eq('status', s);
    if (ctx.orgId) c = c.eq('organization_id', ctx.orgId);
    counts[s] = (await c).count ?? 0;
  }
  let en = ctx.db.from('campaign_enrollments').select('id', { count: 'exact', head: true }).eq('status', 'active');
  if (ctx.orgId) en = en.eq('organization_id', ctx.orgId);
  const activeEnrollments = (await en).count ?? 0;

  return NextResponse.json({ items: (data ?? []).map((m) => ({ ...m, address: addresses.get(String(m.lead_id)) ?? '' })), counts, activeEnrollments }, { headers: { 'cache-control': 'no-store' } });
}

/**
 * POST { id, action: "approve" | "skip" }  or  { action: "approve_batch", limit?: 1-100, channel?: "email" | "sms" }
 * A person approves or skips one queued message. Approving sends it, but only when the scheduler is in approval mode and the launch checklist has no
 * blockers, and only if the lead is still eligible at that moment. Admin only.
 */
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const body = (await req.json().catch(() => ({}))) as { id?: unknown; action?: unknown; limit?: unknown; channel?: unknown };
  const by = String(ctx.actor.user.email || ctx.actor.user.id);
  if (body.action === 'approve_batch') {
    const limit = Math.round(Number(body.limit ?? 25));
    if (!(limit >= 1 && limit <= 100)) return fail('limit must be between 1 and 100.');
    const channel = body.channel === 'email' || body.channel === 'sms' ? body.channel : undefined;
    return NextResponse.json(await approveBatch(ctx.db, { orgId: ctx.orgId, by, req, limit, channel }));
  }
  const id = typeof body.id === 'string' ? body.id : '';
  if (!id) return fail('id is required.');
  if (body.action === 'skip') {
    return (await skipMessage(ctx.db, { id, orgId: ctx.orgId, by })) ? NextResponse.json({ ok: true }) : fail('This message was already handled.', 409);
  }
  if (body.action !== 'approve') return fail('action must be approve or skip.');
  const result = await approveMessage(ctx.db, { id, orgId: ctx.orgId, by, req });
  return result.ok ? NextResponse.json({ ok: true, messageId: result.messageId }) : fail(result.error, result.status, result.blockers ? { blockers: result.blockers } : {});
}
