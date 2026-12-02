import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { buildDualAnalysis } from '@/lib/dualAnalysis/leadDualAnalysis';
import { sellEarnInput } from '@/lib/dualAnalysis/testFixtures';

const create = vi.fn();
vi.mock('@anthropic-ai/sdk', () => ({ default: class { messages = { create }; } }));

let lead: { id: string; dual_analysis: unknown } | null;
const updated: unknown[] = [];
const db = {
  from: () => ({
    select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: lead, error: null }) }), maybeSingle: async () => ({ data: lead, error: null }) }) }),
    update: (row: unknown) => { updated.push(row); const chain: Record<string, unknown> = { eq: () => chain, then: (r: (v: unknown) => void) => r({ error: null }) }; return chain; },
  }),
};
let denied = false;
vi.mock('@/lib/seller/api', () => ({
  sellerContext: async () => (denied ? { error: new Response(JSON.stringify({ error: 'no' }), { status: 403 }) } : { actor: {}, db, orgId: 'org-1' }),
  fail: (message: string, status = 400) => new Response(JSON.stringify({ error: message }), { status }),
}));

import { POST } from './route';

const call = (body: unknown) => POST(new NextRequest('http://x/api/dual-analysis/review', { method: 'POST', body: JSON.stringify(body) })) as Promise<Response>;
const answer = JSON.stringify({ verdict: 'agree', summary: 'Follows the rules.', issues: [], suggestedPath: null, missingCaveats: [] });

beforeEach(() => {
  create.mockReset(); updated.length = 0; denied = false; process.env.ANTHROPIC_API_KEY = 'test-key';
  lead = { id: 'l1', dual_analysis: buildDualAnalysis(sellEarnInput) };
});

describe('POST /api/dual-analysis/review', () => {
  it('saves a review on the record without confirming the path', async () => {
    create.mockResolvedValue({ content: [{ type: 'text', text: answer }] });
    const res = await call({ leadId: 'l1' });
    expect(res.status).toBe(200);
    const saved = (updated[0] as { dual_analysis: { aiReview: { verdict: string }; review: { status: string } } }).dual_analysis;
    expect(saved.aiReview.verdict).toBe('agree');
    expect(saved.review.status).toBe('pending');
    const sent = create.mock.calls[0][0];
    expect(sent.messages[0].content).not.toMatch(/address|contact_name/i);
    expect(sent.temperature).toBe(0);
  });

  it('refuses when the caller is not an admin', async () => {
    denied = true;
    expect((await call({ leadId: 'l1' })).status).toBe(403);
    expect(create).not.toHaveBeenCalled();
  });

  it('needs a lead id, an existing lead and an analysis', async () => {
    expect((await call({})).status).toBe(400);
    lead = null;
    expect((await call({ leadId: 'l1' })).status).toBe(404);
    lead = { id: 'l1', dual_analysis: null };
    expect((await call({ leadId: 'l1' })).status).toBe(422);
    expect(create).not.toHaveBeenCalled();
  });

  it('is unavailable without the Anthropic key', async () => {
    delete process.env.ANTHROPIC_API_KEY;
    expect((await call({ leadId: 'l1' })).status).toBe(503);
  });

  it('does not save an answer it cannot read', async () => {
    create.mockResolvedValue({ content: [{ type: 'text', text: 'Looks fine to me!' }] });
    expect((await call({ leadId: 'l1' })).status).toBe(502);
    expect(updated).toEqual([]);
  });

  it('reports a provider failure and saves nothing', async () => {
    create.mockRejectedValue(new Error('overloaded'));
    expect((await call({ leadId: 'l1' })).status).toBe(502);
    expect(updated).toEqual([]);
  });
});
