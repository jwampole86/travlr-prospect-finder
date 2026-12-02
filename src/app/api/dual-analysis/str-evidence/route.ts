import { NextRequest, NextResponse } from 'next/server';
import { fail, sellerContext } from '@/lib/seller/api';
import { runEvidenceBatch } from '@/lib/dualAnalysis/strEvidenceRunner';

export const maxDuration = 300;

/**
 * POST { limit?: number }  (1 to 15, default 10)
 * Searches the web, through Anthropic's Claude, for evidence that the best-looking leads already run as short-term rentals, and saves what it
 * found, with the pages it cited, on each lead. Admin only and on demand: each batch is paid web searches. Only street address, city, state,
 * ZIP and bedroom/bath counts leave AVYRO, never a name or contact detail. Results feed the Investor exit screen on the dashboard.
 */
export async function POST(req: NextRequest) {
  const ctx = await sellerContext(req);
  if ('error' in ctx) return ctx.error;
  const body = (await req.json().catch(() => ({}))) as { limit?: unknown };
  const limit = Math.min(15, Math.max(1, Math.floor(Number(body.limit)) || 10));
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fail('Web search is not configured (ANTHROPIC_API_KEY is missing).', 503);
  try {
    const run = await runEvidenceBatch(ctx.db, { apiKey, limit, deadline: Date.now() + 240_000 });
    return NextResponse.json(run);
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'The search failed.', 502);
  }
}
