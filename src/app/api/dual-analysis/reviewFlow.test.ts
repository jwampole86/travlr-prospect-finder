import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { buildDualAnalysis, markReviewed } from '@/lib/dualAnalysis/leadDualAnalysis';
import { draftFromLead, inputsFromRecord } from '@/lib/dualAnalysis/draft';
import { sellEarnInput } from '@/lib/dualAnalysis/testFixtures';

/** A fake query builder: every filter returns itself, and awaiting it (or maybeSingle) yields what the test configured for that table operation. */
const writes: Array<{ table: string; row: unknown; filters: string[] }> = [];
const state = { selectRows: [] as unknown[], single: null as unknown, count: 0, updateRows: [{ id: 'l1' }] as unknown[] | null, denied: false, actor: { user: { id: 'u1', email: 'admin@avyropro.ai' } } as unknown };

function builder(table: string, kind: { op: 'select' | 'update'; row?: unknown; head?: boolean }) {
  const filters: string[] = [];
  const result = () => (kind.op === 'update' ? { data: state.updateRows, error: null } : kind.head ? { data: null, count: state.count, error: null } : { data: state.selectRows, count: state.count, error: null });
  const b: unknown = new Proxy({}, {
    get: (_t, prop: string) => {
      if (prop === 'then') return (res: (v: unknown) => void) => res(result());
      if (prop === 'maybeSingle') return async () => ({ data: state.single, error: null });
      return (...args: unknown[]) => {
        filters.push(`${prop}(${args.map(a => (typeof a === 'string' ? a : '')).filter(Boolean).join(',')})`);
        if (prop === 'select' && kind.op === 'update') writes.push({ table, row: kind.row, filters: [...filters] });
        return b;
      };
    },
  });
  return b;
}

const db = {
  from: (table: string) => ({
    select: (...a: unknown[]) => builder(table, { op: 'select', head: (a[1] as { head?: boolean } | undefined)?.head }),
    update: (row: unknown) => builder(table, { op: 'update', row }),
  }),
};

vi.mock('@/lib/seller/api', () => ({
  sellerContext: async () => (state.denied ? { error: new Response(JSON.stringify({ error: 'no' }), { status: 403 }) } : { actor: state.actor, db, orgId: 'org-1' }),
  fail: (message: string, status = 400, extra: Record<string, unknown> = {}) => new Response(JSON.stringify({ error: message, ...extra }), { status }),
}));

const moved = vi.fn(async (..._a: unknown[]) => false);
vi.mock('@/lib/dualAnalysis/campaignService', () => ({ onAnalysisConfirmed: (...a: unknown[]) => moved(...a) }));

import { POST as confirmRoute } from './confirm/route';
import { POST as draftsRoute } from './drafts/route';
import { GET as queueRoute } from './queue/route';

const confirm = (r: NextRequest) => confirmRoute(r) as Promise<Response>;
const drafts = (r: NextRequest) => draftsRoute(r) as Promise<Response>;
const queue = (r: NextRequest) => queueRoute(r) as Promise<Response>;

const post = (url: string, body: unknown) => new NextRequest(`http://x/api/dual-analysis/${url}`, { method: 'POST', body: JSON.stringify(body) });
const json = async (r: Response) => r.json();
const pending = () => buildDualAnalysis(sellEarnInput);
const goodLead = { id: 'l1', price: 820_000, price_type: 'sale', regulation_status: 'Allowed', estimated_adr: 285, estimated_occupancy: 62, estimated_gross_monthly: 5_300, estimated_net_monthly: 2_970 };

beforeEach(() => {
  moved.mockClear();
  writes.length = 0;
  Object.assign(state, { selectRows: [], single: { id: 'l1', dual_analysis: pending(), dual_path: null }, count: 0, updateRows: [{ id: 'l1' }], denied: false, actor: { user: { id: 'u1', email: 'admin@avyropro.ai' } } });
});

describe('POST /api/dual-analysis/confirm', () => {
  it('confirms the suggested path and records who confirmed it', async () => {
    const res = await confirm(post('confirm', { leadId: 'l1' }));
    expect(res.status).toBe(200);
    const body = await json(res);
    expect(body.dualPath).toBe('sell_earn');
    expect(body.record.review).toMatchObject({ status: 'reviewed', reviewedBy: 'admin@avyropro.ai', finalPath: 'sell_earn' });
    const row = writes[0].row as Record<string, unknown>;
    expect(row).toMatchObject({ dual_path: 'sell_earn', dual_path_reviewed_by: 'admin@avyropro.ai' });
    expect(writes[0].filters).toContain('is(dual_path)');
  });

  it('moves a lead from sequence 1 to sequence 2 once its analysis is confirmed, and still confirms if that fails', async () => {
    moved.mockResolvedValueOnce(true);
    const res = await confirm(post('confirm', { leadId: 'l1' }));
    expect(moved).toHaveBeenCalledWith(db, expect.objectContaining({ leadId: 'l1', path: 'sell_earn', by: 'admin@avyropro.ai' }));
    expect((await json(res)).movedToSequence2).toBe(true);
    moved.mockRejectedValueOnce(new Error('boom'));
    const again = await confirm(post('confirm', { leadId: 'l1' }));
    expect(again.status).toBe(200);
    expect((await json(again)).movedToSequence2).toBe(false);
  });

  it('refuses the request when the caller is not an admin', async () => {
    state.denied = true;
    expect((await confirm(post('confirm', { leadId: 'l1' }))).status).toBe(403);
    expect(writes).toHaveLength(0);
  });

  it.each([
    ['no leadId', {}, 400],
    ['an invalid path', { leadId: 'l1', finalPath: 'rent_forever' }, 400],
  ])('rejects %s', async (_n, body, status) => {
    expect((await confirm(post('confirm', body))).status).toBe(status);
    expect(writes).toHaveLength(0);
  });

  it('returns 404 for an unknown lead, 409 for one already confirmed, 422 for one with no analysis', async () => {
    state.single = null;
    expect((await confirm(post('confirm', { leadId: 'zz' }))).status).toBe(404);
    state.single = { id: 'l1', dual_analysis: markReviewed(pending(), { reviewer: 'x@y.co' }), dual_path: 'sell_earn' };
    expect((await confirm(post('confirm', { leadId: 'l1' }))).status).toBe(409);
    state.single = { id: 'l1', dual_analysis: null, dual_path: null };
    expect((await confirm(post('confirm', { leadId: 'l1' }))).status).toBe(422);
    expect(writes).toHaveLength(0);
  });

  it('returns 409 when someone else confirmed it between the read and the write', async () => {
    state.updateRows = [];
    expect((await confirm(post('confirm', { leadId: 'l1' }))).status).toBe(409);
  });

  it('requires a written reason to override the suggested path, then records it', async () => {
    expect((await confirm(post('confirm', { leadId: 'l1', finalPath: 'sell_only' }))).status).toBe(422);
    expect((await confirm(post('confirm', { leadId: 'l1', finalPath: 'sell_only', overrideReason: 'too short' }))).status).toBe(422);
    expect(writes).toHaveLength(0);
    const res = await confirm(post('confirm', { leadId: 'l1', finalPath: 'sell_only', overrideReason: 'Owner told us the HOA is about to ban rentals' }));
    expect(res.status).toBe(200);
    expect((await json(res)).record.review).toMatchObject({ finalPath: 'sell_only', overrideReason: 'Owner told us the HOA is about to ban rentals' });
  });

  it('rebuilds the analysis on the server from edited inputs and drops the stale AI opinion', async () => {
    const draft = draftFromLead(goodLead);
    if (!draft.ok) throw new Error('draft');
    state.single = { id: 'l1', dual_analysis: { ...draft.record, aiReview: { verdict: 'agree' } }, dual_path: null };
    const edited = { ...inputsFromRecord(draft.record), occupancy: 30, needsFastSale: true };
    const res = await confirm(post('confirm', { leadId: 'l1', inputs: edited }));
    expect(res.status).toBe(200);
    const record = (await json(res)).record;
    expect(record.recommendation.path).toBe('sell_only');
    expect(record.rental.assumptions.occupancy).toBe(0.3);
    expect(record.aiReview).toBeUndefined();
    expect(record.draft.edited).toBe(true);
  });

  it('rejects out-of-range edited inputs without writing', async () => {
    const edited = { ...inputsFromRecord(pending()), occupancy: 400 };
    expect((await confirm(post('confirm', { leadId: 'l1', inputs: edited }))).status).toBe(422);
    expect(writes).toHaveLength(0);
  });

  it('will not confirm a conditional analysis without a note, and accepts one with a note', async () => {
    const draft = draftFromLead({ ...goodLead, regulation_status: 'Restricted' });
    if (!draft.ok) throw new Error('draft');
    state.single = { id: 'l1', dual_analysis: draft.record, dual_path: null };
    const noNote = await confirm(post('confirm', { leadId: 'l1' }));
    expect(noNote.status).toBe(422);
    expect((await json(noNote)).error).toMatch(/note/i);
    const withNote = await confirm(post('confirm', { leadId: 'l1', conditionNote: 'Basin cap: on the waitlist' }));
    expect(withNote.status).toBe(200);
  });
});

describe('POST /api/dual-analysis/drafts', () => {
  it('drafts leads that have what it needs, writes only the analysis columns and counts the rest by reason', async () => {
    state.selectRows = [goodLead, { ...goodLead, id: 'l2', price: null }, { ...goodLead, id: 'l3', estimated_adr: null }, { ...goodLead, id: 'l4', regulation_status: 'Prohibited' }];
    const res = await drafts(post('drafts', { limit: 10 }));
    const body = await json(res);
    expect(body).toMatchObject({ created: 2, considered: 4 });
    expect(body.skipped).toEqual(expect.arrayContaining([{ reason: 'no_sale_price', label: expect.any(String), count: 1 }, { reason: 'no_rental_estimate', label: expect.any(String), count: 1 }]));
    expect(writes).toHaveLength(2);
    for (const w of writes) {
      expect(Object.keys(w.row as object).sort()).toEqual(['dual_analysis', 'dual_path', 'dual_path_reviewed_at', 'dual_path_reviewed_by']);
      expect((w.row as { dual_path: unknown }).dual_path).toBeNull();
      expect(w.filters).toContain('is(dual_analysis)');
    }
  });

  it('does not count a lead that was handled by someone else in the meantime', async () => {
    state.selectRows = [goodLead];
    state.updateRows = [];
    expect(await json(await drafts(post('drafts', {})))).toMatchObject({ created: 0, alreadyHandled: 1 });
  });

  it('is admin only', async () => {
    state.denied = true;
    expect((await drafts(post('drafts', {}))).status).toBe(403);
  });
});

describe('GET /api/dual-analysis/queue', () => {
  it('lists leads awaiting review with editable inputs and the header counts', async () => {
    const record = pending();
    state.selectRows = [{ id: 'l1', street_address: '12 Alpine Way', address: null, city: 'Breckenridge', state: 'CO', beds: 3, baths: 2, price: 820_000, prospect_score: 81, regulation_status: 'Allowed', dual_analysis: record }];
    state.count = 7;
    const res = await queue(new NextRequest('http://x/api/dual-analysis/queue?state=co&limit=5'));
    const body = await json(res);
    expect(body).toMatchObject({ awaiting: 7, confirmed: 7, limit: 5 });
    expect(body.items[0]).toMatchObject({ id: 'l1', address: '12 Alpine Way, Breckenridge, CO', score: 81 });
    expect(body.items[0].inputs.value).toBe(record.sale.valueMid);
  });

  it('is admin only', async () => {
    state.denied = true;
    expect((await queue(new NextRequest('http://x/api/dual-analysis/queue'))).status).toBe(403);
  });
});
