import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import { buildFromInputs, parseInputs } from '@/lib/dualAnalysis/draft';
import { leadColumns, markReviewed, type DualAnalysisRecord } from '@/lib/dualAnalysis/leadDualAnalysis';
import type { DualPath } from '@/lib/dualAnalysis/pathRecommendation';
import { onAnalysisConfirmed } from '@/lib/dualAnalysis/campaignService';

const PATHS: DualPath[] = ['sell_only', 'sell_earn', 'rent_then_list', 'investor_exit'];
const MIN_REASON = 10;

/**
 * POST { leadId, inputs?, finalPath?, overrideReason?, conditionNote? }
 * A person confirms a dual analysis. With `inputs`, the analysis is rebuilt on the server from those validated numbers (the browser's figures are
 * never trusted) and any earlier AI second opinion is dropped because it was about different numbers. `finalPath` different from the suggestion
 * is an override and needs a written reason. Conditional eligibility needs a note. Only a lead that has not been confirmed can be confirmed, and
 * only once: a second confirm of the same lead gets a 409. Admin only; the reviewer recorded is the signed-in admin.
 */
export async function POST(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const body = (await req.json().catch(() => ({}))) as { leadId?: unknown; inputs?: unknown; finalPath?: unknown; overrideReason?: unknown; conditionNote?: unknown };
  const leadId = typeof body.leadId === 'string' ? body.leadId.trim() : '';
  if (!leadId) return fail('leadId is required.');
  if (body.finalPath !== undefined && !PATHS.includes(body.finalPath as DualPath)) return fail('finalPath is not a valid path.');
  const reviewer = String(ctx.actor.user.email || ctx.actor.user.user_metadata?.full_name || ctx.actor.user.id || '').trim();
  if (!reviewer) return fail('Could not identify the reviewer.', 403);

  let read = ctx.db.from('leads').select('id, dual_analysis, dual_path').eq('id', leadId);
  if (ctx.orgId) read = read.eq('organization_id', ctx.orgId);
  const { data: lead, error } = await read.maybeSingle();
  if (error) return fail(error.message, 500);
  if (!lead) return fail('Lead not found.', 404);
  if (lead.dual_path) return fail('This analysis was already confirmed.', 409);
  let record = lead.dual_analysis as DualAnalysisRecord | null;
  if (!record?.sale || !record.rental || !record.recommendation) return fail('This lead has no dual analysis to confirm.', 422);

  if (body.inputs !== undefined) {
    const parsed = parseInputs(body.inputs);
    if (!parsed.ok) return fail(parsed.error, 422);
    const rebuilt = buildFromInputs(parsed.inputs);
    record = { ...rebuilt, draft: record.draft ? { ...record.draft, edited: true } : undefined };
  }

  const finalPath = (body.finalPath as DualPath | undefined) ?? record.recommendation.path;
  const overrideReason = typeof body.overrideReason === 'string' ? body.overrideReason.trim() : '';
  if (finalPath !== record.recommendation.path && overrideReason.length < MIN_REASON) return fail(`Overriding the suggested path needs a reason of at least ${MIN_REASON} characters.`, 422);

  let reviewed: DualAnalysisRecord;
  try {
    reviewed = markReviewed(record, {
      reviewer, finalPath, overrideReason: overrideReason || undefined,
      conditionNote: typeof body.conditionNote === 'string' ? body.conditionNote : undefined,
    });
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'The analysis could not be confirmed.', 422);
  }

  let update = ctx.db.from('leads').update(leadColumns(reviewed)).eq('id', leadId).is('dual_path', null);
  if (ctx.orgId) update = update.eq('organization_id', ctx.orgId);
  const { data: rows, error: saveError } = await update.select('id');
  if (saveError) return fail(saveError.message, 500);
  if (!rows || rows.length === 0) return fail('This analysis was already confirmed.', 409);
  // A lead already in sequence 1 moves to sequence 2. This is best-effort: the confirmation is saved either way.
  const movedToSequence2 = await onAnalysisConfirmed(ctx.db, { orgId: ctx.orgId, leadId, path: finalPath, by: reviewer }).catch(() => false);
  return NextResponse.json({ record: reviewed, dualPath: reviewed.review.finalPath, movedToSequence2 });
}
