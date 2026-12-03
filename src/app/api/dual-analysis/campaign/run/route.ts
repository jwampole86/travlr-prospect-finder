import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import { runTick } from '@/lib/dualAnalysis/campaignService';

export const maxDuration = 120;

/**
 * POST: run the scheduler now. It decides what is due for every active enrollment and queues it for approval. It never sends. Does nothing while
 * the scheduler is off. Admin only.
 */
export async function POST(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  try { return NextResponse.json(await runTick(ctx.db, { orgId: ctx.orgId })); } catch (e) { return fail(e instanceof Error ? e.message : 'The scheduler run failed.', 500); }
}
