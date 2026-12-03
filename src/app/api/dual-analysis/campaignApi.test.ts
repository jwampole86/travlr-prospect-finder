import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const svc = {
  loadSettings: vi.fn(), saveSettings: vi.fn(), effectiveReadiness: vi.fn(), enrollLeads: vi.fn(), pickLeadsToEnroll: vi.fn(),
  approveMessage: vi.fn(), skipMessage: vi.fn(), runTick: vi.fn(), stopEnrollment: vi.fn(),
};
vi.mock('@/lib/dualAnalysis/campaignService', () => ({
  loadSettings: (...a: unknown[]) => svc.loadSettings(...a), saveSettings: (...a: unknown[]) => svc.saveSettings(...a), effectiveReadiness: (...a: unknown[]) => svc.effectiveReadiness(...a),
  enrollLeads: (...a: unknown[]) => svc.enrollLeads(...a), pickLeadsToEnroll: (...a: unknown[]) => svc.pickLeadsToEnroll(...a), approveMessage: (...a: unknown[]) => svc.approveMessage(...a),
  skipMessage: (...a: unknown[]) => svc.skipMessage(...a), runTick: (...a: unknown[]) => svc.runTick(...a), stopEnrollment: (...a: unknown[]) => svc.stopEnrollment(...a),
}));

const chain = (result: unknown): unknown => new Proxy({}, { get: (_t, p: string) => (p === 'then' ? (res: (v: unknown) => void) => res(result) : () => chain(result)) });
const dbResult: { rows: unknown[]; enrollmentRows: unknown[] } = { rows: [], enrollmentRows: [] };
const db = { from: (t: string) => chain({ data: t === 'campaign_enrollments' ? dbResult.enrollmentRows : t === 'leads' ? [] : dbResult.rows, count: 3, error: null }) };
let denied = false;
vi.mock('@/lib/seller/api', () => ({
  sellerContext: async () => (denied ? { error: new Response(JSON.stringify({ error: 'no' }), { status: 403 }) } : { actor: { user: { id: 'u1', email: 'admin@avyropro.ai' } }, db, orgId: 'org-1' }),
  fail: (message: string, status = 400, extra: Record<string, unknown> = {}) => new Response(JSON.stringify({ error: message, ...extra }), { status }),
}));
vi.mock('@/lib/supabaseAdmin', () => ({ getSupabaseAdmin: () => ({ from: () => chain({ data: [{ organization_id: 'o1' }, { organization_id: 'o2' }], error: null }) }) }));

import { GET as settingsGet, PUT as settingsPut } from './campaign/settings/route';
import { POST as enroll } from './campaign/enroll/route';
import { GET as messagesGet, POST as messagesPost } from './campaign/messages/route';
import { POST as stop } from './campaign/stop/route';
import { POST as run } from './campaign/run/route';
import { GET as cron } from '../cron/campaign-sequences/route';

const r = (method: string, body?: unknown, url = 'http://x/api/dual-analysis/campaign/x') => new NextRequest(url, { method, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
const j = async (res: Response | undefined) => (res as Response).json();
const as = (fn: unknown) => fn as (req: NextRequest) => Promise<Response>;

beforeEach(() => {
  for (const f of Object.values(svc)) f.mockReset();
  denied = false;
  svc.loadSettings.mockResolvedValue({ mode: 'off', senderName: '' });
  svc.effectiveReadiness.mockReturnValue([{ id: 'postal-address', label: 'Postal address', done: false, blocking: true }, { id: 'utm-links', label: 'UTM links', done: false, blocking: false }]);
  dbResult.rows = []; dbResult.enrollmentRows = [];
});

describe('campaign settings route', () => {
  it('returns the settings, the checklist and only the blocking items that are not done', async () => {
    const body = await j(await as(settingsGet)(r('GET')));
    expect(body.settings.mode).toBe('off');
    expect(body.blockers).toEqual(['Postal address']);
  });

  it('validates and saves a change, recording who made it', async () => {
    const res = await as(settingsPut)(r('PUT', { mode: 'approval', senderName: 'Jordan' }));
    expect(res.status).toBe(200);
    expect(svc.saveSettings).toHaveBeenCalledWith(db, 'org-1', { mode: 'approval', senderName: 'Jordan' }, 'admin@avyropro.ai');
  });

  it('rejects an invalid change without saving', async () => {
    expect((await as(settingsPut)(r('PUT', { mode: 'auto' }))).status).toBe(422);
    expect(svc.saveSettings).not.toHaveBeenCalled();
  });

  it('is admin only', async () => {
    denied = true;
    expect((await as(settingsGet)(r('GET'))).status).toBe(403);
    expect((await as(settingsPut)(r('PUT', { mode: 'off' }))).status).toBe(403);
    expect(svc.saveSettings).not.toHaveBeenCalled();
  });
});

describe('campaign enroll route', () => {
  it('enrolls the leads it is given', async () => {
    svc.enrollLeads.mockResolvedValue({ enrolled: 2, alreadyEnrolled: 0, skipped: [] });
    const res = await as(enroll)(r('POST', { sequence: 'seq1', leadIds: ['a', 'b'] }));
    expect(await j(res)).toMatchObject({ enrolled: 2 });
    expect(svc.enrollLeads).toHaveBeenCalledWith(db, { orgId: 'org-1', sequence: 'seq1', leadIds: ['a', 'b'], by: 'admin@avyropro.ai' });
  });

  it('can pick the best leads itself, within limits', async () => {
    svc.pickLeadsToEnroll.mockResolvedValue(['x', 'y']);
    svc.enrollLeads.mockResolvedValue({ enrolled: 2, alreadyEnrolled: 0, skipped: [] });
    await as(enroll)(r('POST', { sequence: 'seq2', pick: { limit: 25, state: 'co' } }));
    expect(svc.pickLeadsToEnroll).toHaveBeenCalledWith(db, { orgId: 'org-1', sequence: 'seq2', limit: 25, state: 'CO' });
    expect((await as(enroll)(r('POST', { sequence: 'seq1', pick: { limit: 500 } }))).status).toBe(400);
  });

  it('says so when no lead is eligible, without calling the service', async () => {
    svc.pickLeadsToEnroll.mockResolvedValue([]);
    expect(await j(await as(enroll)(r('POST', { sequence: 'seq1', pick: { limit: 10 } })))).toMatchObject({ enrolled: 0, note: 'No eligible leads found.' });
    expect(svc.enrollLeads).not.toHaveBeenCalled();
  });

  it.each([
    ['sequence 3 (agents are sent from Partners)', { sequence: 'seq3', leadIds: ['a'] }],
    ['no sequence', { leadIds: ['a'] }],
    ['no leads or pick', { sequence: 'seq1' }],
    ['an empty list', { sequence: 'seq1', leadIds: [] }],
    ['more than 200 ids', { sequence: 'seq1', leadIds: Array.from({ length: 201 }, (_, i) => `l${i}`) }],
  ])('rejects %s', async (_n, body) => {
    expect((await as(enroll)(r('POST', body))).status).toBe(400);
    expect(svc.enrollLeads).not.toHaveBeenCalled();
  });

  it('is admin only', async () => {
    denied = true;
    expect((await as(enroll)(r('POST', { sequence: 'seq1', leadIds: ['a'] }))).status).toBe(403);
  });
});

describe('campaign messages route', () => {
  it('lists the queue with counts for every status', async () => {
    dbResult.rows = [{ id: 'm1', lead_id: 'L1', step_id: 's1-email-1', status: 'pending_approval' }];
    const body = await j(await as(messagesGet)(r('GET', undefined, 'http://x/api/dual-analysis/campaign/messages?status=pending_approval')));
    expect(body.items[0]).toMatchObject({ id: 'm1', address: '' });
    expect(Object.keys(body.counts).sort()).toEqual(['blocked', 'failed', 'pending_approval', 'sent', 'skipped']);
    expect(body.activeEnrollments).toBe(3);
  });

  it('approves a message with the approver as the sender of record', async () => {
    svc.approveMessage.mockResolvedValue({ ok: true, messageId: 'm1' });
    const req = r('POST', { id: 'm1', action: 'approve' });
    expect(await j(await as(messagesPost)(req))).toEqual({ ok: true, messageId: 'm1' });
    expect(svc.approveMessage).toHaveBeenCalledWith(db, expect.objectContaining({ id: 'm1', orgId: 'org-1', by: 'admin@avyropro.ai', req }));
  });

  it('passes the launch blockers back when sending is not allowed yet', async () => {
    svc.approveMessage.mockResolvedValue({ ok: false, status: 422, error: 'Sending is blocked until the launch checklist is complete.', blockers: ['Postal address'] });
    const res = await as(messagesPost)(r('POST', { id: 'm1', action: 'approve' }));
    expect(res.status).toBe(422);
    expect(await j(res)).toMatchObject({ blockers: ['Postal address'] });
  });

  it('skips a message, and reports one that was already handled', async () => {
    svc.skipMessage.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    expect((await as(messagesPost)(r('POST', { id: 'm1', action: 'skip' }))).status).toBe(200);
    expect((await as(messagesPost)(r('POST', { id: 'm1', action: 'skip' }))).status).toBe(409);
  });

  it('rejects a missing id and an unknown action, and is admin only', async () => {
    expect((await as(messagesPost)(r('POST', { action: 'approve' }))).status).toBe(400);
    expect((await as(messagesPost)(r('POST', { id: 'm1', action: 'delete' }))).status).toBe(400);
    denied = true;
    expect((await as(messagesPost)(r('POST', { id: 'm1', action: 'approve' }))).status).toBe(403);
    expect((await as(messagesGet)(r('GET'))).status).toBe(403);
    expect(svc.approveMessage).not.toHaveBeenCalled();
  });
});

describe('campaign stop and run routes', () => {
  it('stops every active sequence for a lead', async () => {
    dbResult.enrollmentRows = [{ id: 'e1' }, { id: 'e2' }];
    expect(await j(await as(stop)(r('POST', { leadId: 'L1', event: 'replied' })))).toEqual({ stopped: 2 });
    expect(svc.stopEnrollment).toHaveBeenCalledTimes(2);
    expect(svc.stopEnrollment).toHaveBeenCalledWith(db, 'e1', 'replied');
  });

  it('rejects an unknown event', async () => {
    expect((await as(stop)(r('POST', { leadId: 'L1', event: 'nope' }))).status).toBe(400);
    expect(svc.stopEnrollment).not.toHaveBeenCalled();
  });

  it('runs the scheduler on demand and reports its summary', async () => {
    svc.runTick.mockResolvedValue({ mode: 'approval', queued: 4 });
    expect(await j(await as(run)(r('POST')))).toEqual({ mode: 'approval', queued: 4 });
    denied = true;
    expect((await as(run)(r('POST'))).status).toBe(403);
  });
});

describe('cron route', () => {
  it('rejects a call without the cron secret', async () => {
    process.env.CRON_SECRET = 'secret';
    expect((await as(cron)(new NextRequest('http://x/api/cron/campaign-sequences'))).status).toBe(401);
    expect((await as(cron)(new NextRequest('http://x/api/cron/campaign-sequences', { headers: { authorization: 'Bearer wrong' } }))).status).toBe(401);
    expect(svc.runTick).not.toHaveBeenCalled();
  });

  it('queues for each organization in approval mode, and never sends', async () => {
    process.env.CRON_SECRET = 'secret';
    svc.runTick.mockResolvedValue({ mode: 'approval', queued: 1 });
    const res = await as(cron)(new NextRequest('http://x/api/cron/campaign-sequences', { headers: { authorization: 'Bearer secret' } }));
    expect(await j(res)).toMatchObject({ organizations: 2 });
    expect(svc.runTick).toHaveBeenCalledTimes(2);
    expect(svc.approveMessage).not.toHaveBeenCalled();
  });

  it('fails closed when no secret is configured', async () => {
    delete process.env.CRON_SECRET;
    expect((await as(cron)(new NextRequest('http://x/api/cron/campaign-sequences', { headers: { authorization: 'Bearer undefined' } }))).status).toBe(401);
  });
});
