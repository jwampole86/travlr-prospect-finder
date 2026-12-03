import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import { sendTestEmail } from '@/lib/dualAnalysis/campaignService';

/**
 * POST { stepId, variant: "A" | "B" | "C" }
 * Sends one campaign email, filled with an invented sample property, to the signed-in admin's own address so the real sender, subject, footer and
 * unsubscribe link can be checked in a real inbox. It cannot be pointed at any other address, never touches a lead, and is not counted against
 * the daily cap. Admin only.
 */
export async function POST(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const body = (await req.json().catch(() => ({}))) as { stepId?: unknown; variant?: unknown };
  const to = String(ctx.actor.user.email ?? '').trim();
  if (!to) return fail('Your account has no email address to send the test to.', 422);
  const variant = body.variant === 'A' || body.variant === 'B' || body.variant === 'C' ? body.variant : null;
  if (typeof body.stepId !== 'string' || !variant) return fail('stepId and a variant (A, B or C) are required.');
  const result = await sendTestEmail(ctx.db, { orgId: ctx.orgId, to, stepId: body.stepId, variant });
  return result.ok ? NextResponse.json({ ok: true, sentTo: to, subject: result.subject }) : fail(result.errors.join(' '), 422, { errors: result.errors });
}
