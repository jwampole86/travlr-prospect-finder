import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { runTick } from '@/lib/dualAnalysis/campaignService';

export const maxDuration = 120;

/**
 * GET /api/cron/campaign-sequences  (CRON_SECRET, every 15 minutes)
 * For every organization whose scheduler is in approval mode, decides what is due and queues it for a person to approve. It never sends anything:
 * sending only happens when a person approves a queued message. Organizations with the scheduler off are not touched.
 */
export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const db = getSupabaseAdmin();
  const { data, error } = await db.from('campaign_settings').select('organization_id').eq('mode', 'approval');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const results = [];
  for (const row of data ?? []) results.push(await runTick(db, { orgId: String(row.organization_id) }));
  return NextResponse.json({ organizations: results.length, results });
}
