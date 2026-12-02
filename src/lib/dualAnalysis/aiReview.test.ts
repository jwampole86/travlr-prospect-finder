import { describe, expect, it } from 'vitest';
import { buildDualAnalysis, markReviewed } from './leadDualAnalysis';
import { REVIEW_SYSTEM, buildReviewPrompt, consistencyChecks, failedChecks, parseAiReview } from './aiReview';
import { sellEarnInput } from './testFixtures';

const record = buildDualAnalysis(sellEarnInput);
const checks = consistencyChecks(record);
const meta = { model: 'claude-test', checks, now: new Date('2026-12-02T00:00:00Z') };
const good = JSON.stringify({
  verdict: 'questions', summary: 'The path follows the rules, but the result leans on 62% occupancy.',
  issues: [{ severity: 'medium', topic: 'Occupancy', note: 'Check 62% against comparable homes.' }], suggestedPath: 'sell_only', missingCaveats: ['Say that rental income is not guaranteed.'],
});

describe('consistencyChecks', () => {
  it('passes for a record built by buildDualAnalysis', () => {
    expect(failedChecks({ checks })).toEqual([]);
    expect(checks.length).toBeGreaterThan(6);
  });

  it('catches edited figures', () => {
    const bad = { ...record, sale: { ...record.sale, netProceeds: record.sale.netProceeds + 5000 }, rental: { ...record.rental, netIncome: 99999 } };
    const failed = failedChecks({ checks: consistencyChecks(bad) }).map(c => c.name);
    expect(failed).toContain('Net proceeds = midpoint - selling costs');
    expect(failed).toContain('Net income matches gross after costs and setup');
  });

  it('flags rental income shown for a property that is not eligible', () => {
    const bad = { ...record, rental: { ...record.rental, eligibility: 'not_eligible' as const } };
    expect(failedChecks({ checks: consistencyChecks(bad) }).map(c => c.name)).toContain('No rental income is shown for a not-eligible property');
  });

  it('requires a note for conditional eligibility', () => {
    const c = buildDualAnalysis({ ...sellEarnInput, path: { ...sellEarnInput.path, eligibility: 'conditional', conditionalPathIsShort: true } });
    expect(failedChecks({ checks: consistencyChecks(c) }).map(x => x.name)).toContain('Conditional eligibility has a note');
  });
});

describe('buildReviewPrompt', () => {
  it('sends numbers, rules and checks but no owner detail', () => {
    const withNote = markReviewed(buildDualAnalysis({ ...sellEarnInput, path: { ...sellEarnInput.path, eligibility: 'conditional', conditionalPathIsShort: true, conditionNote: 'HOA vote; call Dana at 303-555-0142 or dana@example.com' } }), { reviewer: 'a' });
    const prompt = buildReviewPrompt(withNote);
    expect(prompt).toContain('"netProceeds"');
    expect(prompt).toContain('"arithmeticChecks"');
    expect(prompt).not.toContain('303-555-0142');
    expect(prompt).not.toContain('dana@example.com');
    expect(prompt).not.toMatch(/address|contact_name|owner_name/i);
  });

  it('includes the inputs the rules used, so the reviewer can check them', () => {
    const prompt = buildReviewPrompt(record);
    expect(prompt).toContain('"ruleInputs"');
    expect(prompt).toContain('"saleTimelineMonths": 4');
    expect(prompt).toContain('"propertyReady": true');
    expect(prompt).not.toContain('"rental": {\n   "occupancy"');
  });

  it('tells the model it is advisory and must not invent data', () => {
    expect(REVIEW_SYSTEM).toMatch(/do not confirm anything/i);
    expect(REVIEW_SYSTEM).toMatch(/Do not invent/);
    expect(REVIEW_SYSTEM).toMatch(/legal, tax or investment advice/);
  });
});

describe('parseAiReview', () => {
  it('reads a well-formed review, ignores the suggested path unless it disagrees, and attaches the checks', () => {
    const r = parseAiReview(good, meta)!;
    expect(r).toMatchObject({ verdict: 'questions', suggestedPath: null, model: 'claude-test', reviewedAt: '2026-12-02T00:00:00.000Z' });
    expect(r.issues).toEqual([{ severity: 'medium', topic: 'Occupancy', note: 'Check 62% against comparable homes.' }]);
    expect(r.missingCaveats).toEqual(['Say that rental income is not guaranteed.']);
    expect(r.checks).toBe(checks);
  });

  it('keeps a suggested path when the reviewer disagrees', () => {
    const r = parseAiReview(JSON.stringify({ verdict: 'disagree', summary: 'Rental is fragile.', issues: [], suggestedPath: 'sell_only' }), meta)!;
    expect(r.suggestedPath).toBe('sell_only');
  });

  it('accepts JSON wrapped in prose or fences', () => {
    expect(parseAiReview('Here you go:\n```json\n' + good + '\n```', meta)?.verdict).toBe('questions');
  });

  it('rejects anything that is not a usable review', () => {
    for (const raw of ['', 'no json', '{"verdict":"maybe","summary":"x"}', '{"verdict":"agree"}', '{"verdict":"agree","summary":""}', '{bad json}']) {
      expect(parseAiReview(raw, meta)).toBeNull();
    }
  });

  it('drops malformed issues, caps the list and ignores unknown paths', () => {
    const issues = [{ severity: 'high', topic: 'a', note: 'ok' }, { severity: 'urgent', note: 'bad' }, { severity: 'low', note: '' }, ...Array.from({ length: 10 }, (_, i) => ({ severity: 'low', topic: 't', note: `n${i}` }))];
    const r = parseAiReview(JSON.stringify({ verdict: 'disagree', summary: 's', issues, suggestedPath: 'buy_it' }), meta)!;
    expect(r.issues.length).toBe(6);
    expect(r.issues.every(i => ['high', 'medium', 'low'].includes(i.severity))).toBe(true);
    expect(r.suggestedPath).toBeNull();
  });
});
