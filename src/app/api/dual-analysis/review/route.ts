import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import { REVIEW_SYSTEM, buildReviewPrompt, consistencyChecks, parseAiReview } from '@/lib/dualAnalysis/aiReview';
import type { DualAnalysisRecord } from '@/lib/dualAnalysis/leadDualAnalysis';

export const maxDuration = 60;

const MODEL = process.env.DUAL_REVIEW_MODEL || 'claude-sonnet-4-6';

/**
 * POST { leadId }
 * Asks Anthropic (Claude) for a second opinion on the lead's dual analysis and saves it on the record for the person who confirms the path.
 * Admin only and on demand. Only numbers, assumptions and the rules that fired are sent: no name, address or contact detail. The review is
 * advisory: it never confirms or changes the path, and a person must still review and confirm before any number is quoted to an owner.
 */
export async function POST(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const body = (await req.json().catch(() => ({}))) as { leadId?: unknown };
  const leadId = typeof body.leadId === 'string' ? body.leadId.trim() : '';
  if (!leadId) return fail('leadId is required.');
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fail('AI review is not configured (ANTHROPIC_API_KEY is missing).', 503);

  let q = ctx.db.from('leads').select('id, dual_analysis').eq('id', leadId);
  if (ctx.orgId) q = q.eq('organization_id', ctx.orgId);
  const { data: lead, error } = await q.maybeSingle();
  if (error) return fail(error.message, 500);
  if (!lead) return fail('Lead not found.', 404);
  const record = lead.dual_analysis as DualAnalysisRecord | null;
  if (!record?.sale || !record.rental || !record.recommendation) return fail('This lead has no dual analysis to review.', 422);

  const checks = consistencyChecks(record);
  try {
    const client = new Anthropic({ apiKey, maxRetries: 2 });
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1200,
      temperature: 0,
      system: REVIEW_SYSTEM,
      messages: [{ role: 'user', content: buildReviewPrompt(record, checks) }],
    });
    const raw = response.content.filter(b => b.type === 'text').map(b => (b as { text: string }).text).join('\n');
    const review = parseAiReview(raw, { model: MODEL, checks });
    if (!review) return fail('The AI review could not be read. Try again.', 502);

    let update = ctx.db.from('leads').update({ dual_analysis: { ...record, aiReview: review } }).eq('id', leadId);
    if (ctx.orgId) update = update.eq('organization_id', ctx.orgId);
    const { error: saveError } = await update;
    if (saveError) return fail(saveError.message, 500);
    return NextResponse.json({ review });
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'The AI review failed.', 502);
  }
}
