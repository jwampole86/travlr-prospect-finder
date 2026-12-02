import Anthropic from '@anthropic-ai/sdk';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  COUNTS_AS_OPERATING, EVIDENCE_SYSTEM, buildEvidencePrompt, candidateScore, parseEvidence, toEvidenceLead,
  type CandidateRow, type StrEvidence,
} from './strEvidence';

export const EVIDENCE_MODEL = process.env.STR_EVIDENCE_MODEL || 'claude-sonnet-4-6';
export const GROUP_SIZE = 5;
const CANDIDATE_COLUMNS = 'id,address,city,state,zip,beds,baths,regulation_status,estimated_net_monthly,airdna_annual_revenue,airdna_data';

export interface EvidenceRun {
  checked: number;
  operating: number;
  likely: number;
  noEvidence: number;
  unclear: number;
  failedGroups: number;
  results: Array<{ id: string; verdict: StrEvidence['verdict']; summary: string }>;
}

/**
 * The next properties worth a search, best first: those with an AirDNA estimate (which carries nearby Airbnb comparables, a cheap sign the home is
 * listed), then rental-allowed homes with the largest estimated income. Skips anything already checked, already known to operate, or Prohibited.
 */
export async function selectEvidenceCandidates(db: SupabaseClient, limit: number): Promise<CandidateRow[]> {
  const base = () => db.from('leads').select(CANDIDATE_COLUMNS)
    .or('is_synthetic.is.null,is_synthetic.eq.false')
    .is('str_evidence', null).is('existing_platforms', null).is('dual_path', null)
    .not('address', 'is', null).not('city', 'is', null).not('state', 'is', null)
    .neq('regulation_status', 'Prohibited');
  const { data: airdna } = await base().gt('airdna_annual_revenue', 0).limit(2000);
  const ranked = ((airdna ?? []) as unknown as CandidateRow[]).map(row => ({ row, score: candidateScore(row) })).filter(x => x.score >= 0)
    .sort((a, b) => b.score - a.score).map(x => x.row).slice(0, limit);
  if (ranked.length >= limit) return ranked;
  const have = new Set(ranked.map(r => r.id));
  const { data: more } = await base().eq('regulation_status', 'Allowed').gt('estimated_net_monthly', 0)
    .order('estimated_net_monthly', { ascending: false }).limit(limit + have.size);
  return [...ranked, ...((more ?? []) as unknown as CandidateRow[]).filter(r => !have.has(r.id))].slice(0, limit);
}

async function checkGroup(client: Anthropic, group: CandidateRow[]): Promise<StrEvidence[]> {
  const response = await client.messages.create({
    model: EVIDENCE_MODEL,
    max_tokens: 3500,
    temperature: 0,
    system: EVIDENCE_SYSTEM,
    tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 12 }],
    messages: [{ role: 'user', content: buildEvidencePrompt(group.map(toEvidenceLead)) }],
  } as never) as unknown as { content: Array<{ type: string; text?: string; content?: unknown }> };
  const raw = response.content.filter(b => b.type === 'text').map(b => b.text ?? '').join('\n');
  const foundUrls = response.content
    .filter(b => b.type === 'web_search_tool_result' && Array.isArray(b.content))
    .flatMap(b => b.content as Array<{ type?: string; url?: string }>)
    .filter(item => item.type === 'web_search_result' && item.url)
    .map(item => String(item.url));
  return parseEvidence(raw, group.length, foundUrls, { model: EVIDENCE_MODEL });
}

/** Checks up to `limit` properties in groups, saving each result on its lead. A group that fails is left unchecked so it can be retried. */
export async function runEvidenceBatch(db: SupabaseClient, opts: { apiKey: string; limit: number; deadline?: number }): Promise<EvidenceRun> {
  const run: EvidenceRun = { checked: 0, operating: 0, likely: 0, noEvidence: 0, unclear: 0, failedGroups: 0, results: [] };
  const candidates = await selectEvidenceCandidates(db, opts.limit);
  const client = new Anthropic({ apiKey: opts.apiKey, maxRetries: 2 });
  for (let i = 0; i < candidates.length; i += GROUP_SIZE) {
    if (opts.deadline && Date.now() > opts.deadline) break;
    const group = candidates.slice(i, i + GROUP_SIZE);
    let answers: StrEvidence[];
    try { answers = await checkGroup(client, group); } catch { run.failedGroups++; continue; }
    for (let k = 0; k < group.length; k++) {
      const evidence = answers[k];
      const { error } = await db.from('leads').update({ str_evidence: evidence }).eq('id', group[k].id);
      if (error) continue;
      run.checked++;
      if (evidence.verdict === 'operating') run.operating++;
      else if (evidence.verdict === 'likely_operating') run.likely++;
      else if (evidence.verdict === 'no_evidence') run.noEvidence++;
      else run.unclear++;
      run.results.push({ id: group[k].id, verdict: evidence.verdict, summary: evidence.summary });
    }
  }
  return run;
}

export const countsAsOperating = (v: StrEvidence['verdict']) => COUNTS_AS_OPERATING.includes(v);
