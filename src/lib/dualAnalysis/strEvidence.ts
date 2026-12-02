/**
 * Finding properties that already run as short-term rentals, for the Investor exit screen. An AI model (Anthropic Claude) searches the web
 * for a listing or a short-term-rental license at each address and must cite pages; AVYRO keeps only citations that were really among the
 * pages the search returned, and never counts a claim without one. A person can open the cited pages to check. Only street address, city,
 * state, ZIP and bedroom/bath counts are sent: no owner name or contact detail, and no lead id.
 */

export type EvidenceVerdict = 'operating' | 'likely_operating' | 'no_evidence' | 'unclear';

export interface EvidenceLink { url: string; note: string }

/** Stored in leads.str_evidence. */
export interface StrEvidence {
  verdict: EvidenceVerdict;
  platforms: string[];
  evidence: EvidenceLink[];
  summary: string;
  checkedAt: string;
  model: string;
}

export interface EvidenceLead {
  street: string; city: string; state: string; zip: string | null;
  beds: number | null; baths: number | null;
}

export const COUNTS_AS_OPERATING: readonly EvidenceVerdict[] = ['operating', 'likely_operating'];

// ─── Choosing who to check ───────────────────────────────────────────────────

interface Comp { meters?: number | null; beds?: number | null; reviews?: number | null; revenue?: number | null }

export interface CandidateRow {
  id: string; address: string | null; city: string | null; state: string | null; zip: string | null; beds: number | null; baths: number | null;
  regulation_status: string | null; estimated_net_monthly: number | null; airdna_annual_revenue: number | null;
  airdna_data?: { comps?: Comp[] } | null;
}

/**
 * Higher is more likely to be worth a search. A nearby Airbnb comparable (within tens of metres, same bedroom count) is the strongest cheap sign
 * that this very home is listed, since AirDNA's comparables are active listings. Rental allowed and a larger income estimate add a little.
 */
export function candidateScore(row: CandidateRow): number {
  if (!row.address || !row.city || !row.state) return -1;
  if (row.regulation_status === 'Prohibited') return -1;
  let score = 0;
  const comps = row.airdna_data?.comps ?? [];
  const nearest = comps.reduce<Comp | null>((best, c) => (typeof c.meters === 'number' && (!best || c.meters < (best.meters ?? Infinity)) ? c : best), null);
  if (nearest && typeof nearest.meters === 'number') {
    if (nearest.meters < 30) score += 60;
    else if (nearest.meters < 75) score += 40;
    else if (nearest.meters < 200) score += 20;
    if (row.beds && nearest.beds && row.beds === nearest.beds && nearest.meters < 200) score += 10;
    if ((nearest.reviews ?? 0) >= 10 && nearest.meters < 75) score += 5;
  }
  if (row.regulation_status === 'Allowed') score += 10;
  if ((row.airdna_annual_revenue ?? 0) >= 40_000) score += 5;
  if ((row.estimated_net_monthly ?? 0) > 0) score += 2;
  return score;
}

export function toEvidenceLead(row: CandidateRow): EvidenceLead {
  return {
    street: String(row.address ?? '').split(',')[0].trim(), city: String(row.city ?? '').trim(), state: String(row.state ?? '').trim(),
    zip: row.zip ? String(row.zip).trim() : null, beds: row.beds ?? null, baths: row.baths ?? null,
  };
}

// ─── Prompt and answer ───────────────────────────────────────────────────────

export const EVIDENCE_SYSTEM = `You check whether specific residential properties already operate as short-term rentals (Airbnb, Vrbo, direct booking sites, or a licensed short-term rental). You have a web search tool.

For each numbered property, search for evidence at that address: a current or recent listing, a short-term rental license or permit record that names the address, or a rental management page for that exact home.

Rules:
- Report only what pages you actually found. Never guess, and never infer from the neighborhood alone. Absence of evidence is "no_evidence", not a guess.
- Airbnb and Vrbo hide the exact address. Match a listing to a property only on specific details (the bedroom and bathroom counts, the street or building named, a license number tied to the address). Say what matched.
- "operating": a page clearly ties a current or recent listing or license to this exact address. "likely_operating": strong but indirect evidence, such as a listing whose street, building or bedroom/bathroom detail matches. "unclear": conflicting or weak evidence. "no_evidence": nothing found after searching.
- Every operating or likely_operating answer must include at least one https URL you opened or that a search returned, with a one-sentence note on what the page shows.
- Do not include any personal information about people.

Answer with one JSON object and nothing else:
{"results":[{"n":1,"verdict":"operating"|"likely_operating"|"no_evidence"|"unclear","platforms":["airbnb","vrbo","license","other"],"evidence":[{"url":"https://...","note":"..."}],"summary":"one sentence"}]}
Return one result for every number.`;

export function buildEvidencePrompt(leads: EvidenceLead[]): string {
  const list = leads.map((l, i) => `${i + 1}. ${l.street}, ${l.city}, ${l.state}${l.zip ? ` ${l.zip}` : ''}${l.beds ? ` | ${l.beds} bed` : ''}${l.baths ? ` ${l.baths} bath` : ''}`).join('\n');
  return `Check these properties.\n\n${list}`;
}

const VERDICTS: readonly EvidenceVerdict[] = ['operating', 'likely_operating', 'no_evidence', 'unclear'];
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** A cited page counts only if it was among the pages the search returned (or sits under one of them). */
function citedByTheSearch(url: string, found: ReadonlySet<string>): boolean {
  const norm = (u: string) => u.replace(/[#?].*$/, '').replace(/\/+$/, '').toLowerCase();
  const target = norm(url);
  return [...found].some(f => { const n = norm(f); return n === target || target.startsWith(n + '/') || n.startsWith(target + '/'); });
}

/**
 * Reads the model's answer for `count` properties. Returns an entry per property; a missing or unreadable answer is "unclear". An operating or
 * likely_operating verdict without at least one citation that the search really returned is downgraded to "unclear".
 */
export function parseEvidence(raw: string, count: number, foundUrls: readonly string[], meta: { model: string; now?: Date }): StrEvidence[] {
  const found = new Set(foundUrls.filter(u => /^https:\/\//i.test(u)));
  const checkedAt = (meta.now ?? new Date()).toISOString();
  const blank = (summary: string): StrEvidence => ({ verdict: 'unclear', platforms: [], evidence: [], summary, checkedAt, model: meta.model });
  const out: StrEvidence[] = Array.from({ length: count }, () => blank('No usable answer for this property.'));
  const start = raw.indexOf('{'); const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) return out;
  let json: { results?: unknown };
  try { json = JSON.parse(raw.slice(start, end + 1)); } catch { return out; }
  if (!Array.isArray(json.results)) return out;
  for (const item of json.results as Array<Record<string, unknown>>) {
    const n = Number(item?.n);
    if (!Number.isInteger(n) || n < 1 || n > count) continue;
    const verdict = VERDICTS.includes(item.verdict as EvidenceVerdict) ? (item.verdict as EvidenceVerdict) : 'unclear';
    const evidence: EvidenceLink[] = (Array.isArray(item.evidence) ? item.evidence : []).flatMap((e): EvidenceLink[] => {
      const o = e as Record<string, unknown>;
      const url = clean(o?.url, 500);
      return /^https:\/\//i.test(url) && citedByTheSearch(url, found) ? [{ url, note: clean(o.note, 240) }] : [];
    }).slice(0, 3);
    const counts = COUNTS_AS_OPERATING.includes(verdict);
    out[n - 1] = {
      verdict: counts && evidence.length === 0 ? 'unclear' : verdict,
      platforms: (Array.isArray(item.platforms) ? item.platforms : []).map(p => clean(p, 30).toLowerCase()).filter(Boolean).slice(0, 4),
      evidence,
      summary: counts && evidence.length === 0 ? 'The answer cited no page the search returned, so it is not counted.' : clean(item.summary, 300),
      checkedAt, model: meta.model,
    };
  }
  return out;
}
