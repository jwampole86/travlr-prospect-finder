import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import { parseSettingsPatch } from '@/lib/dualAnalysis/campaignSettings';
import { effectiveReadiness, loadSettings, preflight, saveSettings } from '@/lib/dualAnalysis/campaignService';

const who = (actor: { user: { email?: string | null; id: string } }) => String(actor.user.email || actor.user.id);

/** GET: the scheduler's settings, the launch checklist and what is still blocking sending. Admin only. */
export async function GET(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const settings = await loadSettings(ctx.db, ctx.orgId);
  const checklist = effectiveReadiness(settings);
  const readiness = await preflight(ctx.db, settings, ctx.orgId).catch(() => null);
  return NextResponse.json({ settings, checklist, blockers: checklist.filter((c) => c.blocking && !c.done).map((c) => c.label), postalAddressFromEnv: !settings.postalAddress && !!process.env.COMPANY_POSTAL_ADDRESS, preflight: readiness }, { headers: { 'cache-control': 'no-store' } });
}

/**
 * PUT { mode?, senderName?, analysisRequestUrl?, bookingUrl?, postalAddress?, smsOptInFormLive?, stopHandlingTested?, attorneyReviewed?, utmLinksChecked? }
 * Changes the settings. Turning the scheduler to approval mode only starts queueing messages for a person to approve; nothing is sent until the
 * checklist has no blockers and a person approves each message. Admin only.
 */
export async function PUT(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const parsed = parseSettingsPatch(await req.json().catch(() => null));
  if (!parsed.ok) return fail(parsed.error, 422);
  try { await saveSettings(ctx.db, ctx.orgId, parsed.patch, who(ctx.actor)); } catch (e) { return fail(e instanceof Error ? e.message : 'Could not save the settings.', 500); }
  const settings = await loadSettings(ctx.db, ctx.orgId);
  const checklist = effectiveReadiness(settings);
  const readiness = await preflight(ctx.db, settings, ctx.orgId).catch(() => null);
  return NextResponse.json({ settings, checklist, blockers: checklist.filter((c) => c.blocking && !c.done).map((c) => c.label), postalAddressFromEnv: !settings.postalAddress && !!process.env.COMPANY_POSTAL_ADDRESS, preflight: readiness });
}
