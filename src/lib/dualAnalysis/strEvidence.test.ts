import { describe, expect, it } from 'vitest';
import { EVIDENCE_SYSTEM, buildEvidencePrompt, candidateScore, parseEvidence, toEvidenceLead, type CandidateRow } from './strEvidence';

const row = (over: Partial<CandidateRow> = {}): CandidateRow => ({
  id: 'l1', address: '12 Alpine Way, Breckenridge, CO', city: 'Breckenridge', state: 'CO', zip: '80424', beds: 3, baths: 2,
  regulation_status: 'Allowed', estimated_net_monthly: 2000, airdna_annual_revenue: 60000, airdna_data: { comps: [{ meters: 20, beds: 3, reviews: 40 }] }, ...over,
});
const meta = { model: 'm', now: new Date('2026-12-02T00:00:00Z') };
const found = ['https://www.airbnb.com/rooms/123', 'https://www.vrbo.com/456'];

describe('candidateScore', () => {
  it('ranks a very close comparable above a distant one, and rental-allowed above unknown', () => {
    const close = candidateScore(row());
    const far = candidateScore(row({ airdna_data: { comps: [{ meters: 900, beds: 3 }] } }));
    const unknown = candidateScore(row({ regulation_status: 'Unknown' }));
    expect(close).toBeGreaterThan(far);
    expect(close).toBeGreaterThan(unknown);
  });

  it('never picks a Prohibited lead or one without an address', () => {
    expect(candidateScore(row({ regulation_status: 'Prohibited' }))).toBe(-1);
    expect(candidateScore(row({ address: null }))).toBe(-1);
    expect(candidateScore(row({ city: null }))).toBe(-1);
  });
});

describe('buildEvidencePrompt', () => {
  it('sends only the address, city, state, ZIP and bed/bath counts, numbered', () => {
    const prompt = buildEvidencePrompt([toEvidenceLead(row()), toEvidenceLead(row({ address: '9 Pine St', zip: null, beds: null, baths: null }))]);
    expect(prompt).toContain('1. 12 Alpine Way, Breckenridge, CO 80424 | 3 bed 2 bath');
    expect(prompt).toContain('2. 9 Pine St, Breckenridge, CO');
    expect(prompt).not.toMatch(/l1|owner|phone|email|name/i);
  });

  it('tells the model to cite pages, never guess, and avoid personal information', () => {
    expect(EVIDENCE_SYSTEM).toMatch(/Never guess/);
    expect(EVIDENCE_SYSTEM).toMatch(/at least one https URL/);
    expect(EVIDENCE_SYSTEM).toMatch(/personal information/);
  });
});

describe('parseEvidence', () => {
  const good = JSON.stringify({ results: [
    { n: 1, verdict: 'operating', platforms: ['Airbnb'], evidence: [{ url: 'https://www.airbnb.com/rooms/123', note: 'Listing for a 3-bed on Alpine Way.' }], summary: 'Active Airbnb listing.' },
    { n: 2, verdict: 'no_evidence', platforms: [], evidence: [], summary: 'Nothing found.' },
  ] });

  it('keeps a verdict whose citation was really returned by the search', () => {
    const [a, b] = parseEvidence(good, 2, found, meta);
    expect(a).toMatchObject({ verdict: 'operating', platforms: ['airbnb'], checkedAt: '2026-12-02T00:00:00.000Z', model: 'm' });
    expect(a.evidence).toEqual([{ url: 'https://www.airbnb.com/rooms/123', note: 'Listing for a 3-bed on Alpine Way.' }]);
    expect(b.verdict).toBe('no_evidence');
  });

  it('downgrades an operating claim whose citation the search never returned', () => {
    const made = JSON.stringify({ results: [{ n: 1, verdict: 'operating', evidence: [{ url: 'https://www.airbnb.com/rooms/999', note: 'x' }], summary: 'y' }] });
    const [a] = parseEvidence(made, 1, found, meta);
    expect(a.verdict).toBe('unclear');
    expect(a.evidence).toEqual([]);
    expect(a.summary).toMatch(/not counted/);
  });

  it('downgrades an operating claim with no citation at all, and rejects non-https links', () => {
    const none = JSON.stringify({ results: [{ n: 1, verdict: 'likely_operating', evidence: [{ url: 'http://airbnb.com/rooms/123', note: 'x' }], summary: 'y' }] });
    expect(parseEvidence(none, 1, ['http://airbnb.com/rooms/123'], meta)[0].verdict).toBe('unclear');
  });

  it('accepts a citation that sits under a returned page, ignoring query strings', () => {
    const under = JSON.stringify({ results: [{ n: 1, verdict: 'likely_operating', evidence: [{ url: 'https://www.vrbo.com/456?adults=2', note: 'Matches.' }], summary: 's' }] });
    expect(parseEvidence(under, 1, found, meta)[0]).toMatchObject({ verdict: 'likely_operating' });
  });

  it('marks properties the model skipped, or an unreadable answer, as unclear instead of dropping them', () => {
    expect(parseEvidence(good, 3, found, meta)[2].verdict).toBe('unclear');
    for (const raw of ['', 'no json here', '{"results": "x"}', '{bad}']) {
      expect(parseEvidence(raw, 2, found, meta).map(e => e.verdict)).toEqual(['unclear', 'unclear']);
    }
  });

  it('ignores out-of-range numbers and unknown verdicts, and caps evidence at three', () => {
    const many = JSON.stringify({ results: [
      { n: 9, verdict: 'operating', evidence: [], summary: 'x' },
      { n: 1, verdict: 'definitely', evidence: [], summary: 'x' },
      { n: 2, verdict: 'operating', evidence: Array.from({ length: 6 }, () => ({ url: 'https://www.vrbo.com/456', note: 'n' })), summary: 'x' },
    ] });
    const r = parseEvidence(many, 2, found, meta);
    expect(r[0].verdict).toBe('unclear');
    expect(r[1].evidence.length).toBe(3);
  });
});
