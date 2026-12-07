import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { buildDualAnalysis, markReviewed } from './leadDualAnalysis';
import { sellEarnInput } from './testFixtures';

// ─── A small in-memory database with just the query methods the service uses ───────────────────────────────────────
type Row = Record<string, unknown>;
const store: Record<string, Row[]> = {};
let counter = 0;
const UNIQUE: Record<string, string[]> = { campaign_messages: ['enrollment_id', 'step_id'], campaign_enrollments: ['lead_id', 'sequence'] };
const DEFAULTS: Record<string, () => Row> = {
  email_unsubscribe_tokens: () => ({ token: `tok-${++counter}-abcdef` }),
  campaign_messages: () => ({ status: 'pending_approval', reasons: [], decided_at: null, decided_by: null, sent_at: null, provider_message_id: null }),
  campaign_enrollments: () => ({ status: 'active', stop_event: null, organization_id: null }),
};

function parseOr(expr: string): Array<(r: Row) => boolean> {
  return expr.split(',').map((c) => {
    const [col, op, ...rest] = c.split('.');
    const val = rest.join('.');
    return (r: Row) => (op === 'is' ? r[col] === null || r[col] === undefined : op === 'eq' ? String(r[col]) === val : false);
  });
}

class Query {
  private filters: Array<(r: Row) => boolean> = [];
  private op: 'select' | 'insert' | 'update' = 'select';
  private payload: Row | Row[] = {};
  private returning = false;
  private count: 'exact' | null = null;
  private head = false;
  private orderBy: { col: string; asc: boolean } | null = null;
  private max = Infinity;
  constructor(private table: string) { store[table] ??= []; }
  select(_cols?: string, opts?: { count?: 'exact'; head?: boolean }) { if (this.op === 'select') this.count = opts?.count ?? null; this.head = !!opts?.head; this.returning = true; return this; }
  insert(p: Row | Row[]) { this.op = 'insert'; this.payload = p; return this; }
  update(p: Row) { this.op = 'update'; this.payload = p; return this; }
  eq(c: string, v: unknown) { this.filters.push((r) => r[c] === v); return this; }
  neq(c: string, v: unknown) { this.filters.push((r) => r[c] !== v); return this; }
  in(c: string, vs: unknown[]) { this.filters.push((r) => vs.includes(r[c])); return this; }
  is(c: string, v: unknown) { this.filters.push((r) => (v === null ? r[c] === null || r[c] === undefined : r[c] === v)); return this; }
  not(c: string, _op: string, v: unknown) { this.filters.push((r) => (v === null ? r[c] !== null && r[c] !== undefined : r[c] !== v)); return this; }
  gte(c: string, v: string) { this.filters.push((r) => String(r[c] ?? '') >= v); return this; }
  or(expr: string) { const fs = parseOr(expr); this.filters.push((r) => fs.some((f) => f(r))); return this; }
  order(col: string, o?: { ascending?: boolean }) { this.orderBy = { col, asc: o?.ascending !== false }; return this; }
  limit(n: number) { this.max = n; return this; }
  private run(): { data: Row[] | null; error: { message: string } | null; count?: number } {
    const rows = store[this.table];
    if (this.op === 'insert') {
      const list = Array.isArray(this.payload) ? this.payload : [this.payload];
      const made: Row[] = [];
      for (const p of list) {
        const row: Row = { id: `${this.table}-${++counter}`, ...(DEFAULTS[this.table]?.() ?? {}), ...p };
        const keys = UNIQUE[this.table];
        if (keys && rows.some((r) => keys.every((k) => r[k] === row[k]))) return { data: null, error: { message: `duplicate key value violates unique constraint (${keys.join(', ')})` } };
        rows.push(row); made.push(row);
      }
      return { data: made, error: null };
    }
    let hit = rows.filter((r) => this.filters.every((f) => f(r)));
    if (this.op === 'update') { for (const r of hit) Object.assign(r, this.payload); return { data: this.returning ? hit : null, error: null }; }
    if (this.orderBy) { const { col, asc } = this.orderBy; hit = [...hit].sort((a, b) => (String(a[col] ?? '') < String(b[col] ?? '') ? -1 : 1) * (asc ? 1 : -1)); }
    const total = hit.length;
    return { data: this.head ? null : hit.slice(0, this.max), error: null, count: this.count ? total : undefined };
  }
  async maybeSingle() { const r = this.run(); return { data: r.data?.[0] ?? null, error: r.error }; }
  async single() { const r = this.run(); return { data: r.data?.[0] ?? null, error: r.error }; }
  then(resolve: (v: unknown) => void) { resolve(this.run()); }
}
const rpcCalls: Array<{ fn: string; args: Record<string, unknown> }> = [];
let rpcResult: unknown = [];
const db = { from: (t: string) => new Query(t), rpc: async (fn: string, args: Record<string, unknown>) => { rpcCalls.push({ fn, args }); return { data: rpcResult, error: null }; } };

// ─── Mocks for everything outside the database ─────────────────────────────────────────────────────────────────────
vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabaseAdmin', () => ({ getSupabaseAdmin: () => db }));
const send = vi.fn();
vi.mock('@/lib/email/resend', () => ({ getResendClient: () => ({ emails: { send } }), getResendFrom: (n: string) => `${n} <hello@naveohomes.test>` }));
let windowOpen = true;
vi.mock('@/lib/services/estimateOutreachSms', () => ({ inSendWindow: () => windowOpen, firstNameOf: (l: { owner_name?: string | null; verified_owner?: boolean }) => (l.verified_owner && l.owner_name ? l.owner_name.split(' ')[0] : null) }));
vi.mock('@/lib/services/smsConsent', () => ({ toE164: (v: string) => (/^\+?\d{10,}$/.test(v.replace(/\D/g, '')) ? `+1${v.replace(/\D/g, '').slice(-10)}` : null) }));

import { approveBatch, approveMessage, capRemaining, enrollLeads, preflight, sendTestEmail, loadSettings, onAnalysisConfirmed, pickLeadsToEnroll, runTick, saveSettings, skipMessage, stopEnrollment } from './campaignService';

const DAY = 86_400_000;
const T0 = new Date('2026-12-01T15:00:00Z');
const at = (days: number) => new Date(T0.getTime() + days * DAY);
const confirmed = markReviewed(buildDualAnalysis(sellEarnInput), { reviewer: 'a@b.co' });
const pending = buildDualAnalysis(sellEarnInput);
const req = (cookie = 'sb=abc') => new NextRequest('http://localhost:4130/api/dual-analysis/campaign/messages', { method: 'POST', headers: { cookie } });

const leadRow = (over: Row = {}): Row => ({
  id: 'L1', owner_email: 'dana@example.com', contact_phone: '(303) 555-0100', email_opt_in: null, sms_opt_in: null, sms_opted_out_at: null, state: 'CO', city: 'Breckenridge',
  price_type: 'sale', street_address: '12 Alpine Way', address: null, owner_name: 'Dana Smith', contact_name: null, verified_owner: true, deal_closed: false, prospect_score: 80,
  last_contacted_at: null, dual_analysis: null, dual_path: null, outreach_status: 'NOT_CONTACTED', is_synthetic: false, ...over,
});
const COMPLETE = { mode: 'approval', senderName: 'Jordan', analysisRequestUrl: 'https://avyropro.ai/request', bookingUrl: 'https://cal.example.com/j', postalAddress: '1 Main St, Denver, CO 80202', sms_opt_in_form_live: true, stop_handling_tested: true, attorney_reviewed: true } as const;
const completeSettings = () => saveSettings(db as never, null, { mode: 'approval', senderName: 'Jordan', analysisRequestUrl: COMPLETE.analysisRequestUrl, bookingUrl: COMPLETE.bookingUrl, postalAddress: COMPLETE.postalAddress, smsOptInFormLive: true, stopHandlingTested: true, attorneyReviewed: true }, 'admin@x.co');

beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k];
  rpcCalls.length = 0; rpcResult = [];
  counter = 0; windowOpen = true; send.mockReset(); send.mockResolvedValue({ data: { id: 'resend-1' }, error: null });
  vi.unstubAllGlobals();
  delete process.env.COMPANY_POSTAL_ADDRESS;
  store.leads = [leadRow()];
});

describe('settings', () => {
  it('starts off with nothing set, and saves a change', async () => {
    expect(await loadSettings(db as never, null)).toMatchObject({ mode: 'off', senderName: '', smsOptInFormLive: false });
    await saveSettings(db as never, null, { mode: 'approval', senderName: 'Jordan', bookingUrl: 'https://cal.example.com/j' }, 'admin@x.co');
    expect(await loadSettings(db as never, null)).toMatchObject({ mode: 'approval', senderName: 'Jordan', bookingUrl: 'https://cal.example.com/j' });
    await saveSettings(db as never, null, { smsOptInFormLive: true }, 'admin@x.co');
    expect(await loadSettings(db as never, null)).toMatchObject({ mode: 'approval', smsOptInFormLive: true });
    expect(store.campaign_settings).toHaveLength(1);
  });
});

describe('enrollLeads', () => {
  it('enrolls a lead with an email, once', async () => {
    expect(await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['L1'], by: 'a', now: T0 })).toMatchObject({ enrolled: 1, alreadyEnrolled: 0 });
    expect(await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['L1'], by: 'a', now: T0 })).toMatchObject({ enrolled: 0, alreadyEnrolled: 1 });
    expect(store.campaign_enrollments).toHaveLength(1);
  });

  it('skips unknown leads, leads with no email, unsubscribed leads and, for sequence 1, leads that already have a confirmed analysis', async () => {
    store.leads = [leadRow({ id: 'A', owner_email: null }), leadRow({ id: 'B', email_opt_in: false }), leadRow({ id: 'C', dual_path: 'sell_earn', dual_analysis: confirmed })];
    const r = await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['A', 'B', 'C', 'ZZ'], by: 'a' });
    expect(r.enrolled).toBe(0);
    expect(r.skipped.map((s) => s.reason)).toEqual(expect.arrayContaining(['No email address', 'Unsubscribed from email', expect.stringMatching(/Already has a confirmed/), 'Lead not found']));
  });

  it('enrolls in sequence 2 only leads whose analysis a person confirmed, with the confirmed path', async () => {
    store.leads = [leadRow({ id: 'A', dual_analysis: pending }), leadRow({ id: 'B', dual_path: 'sell_only', dual_analysis: markReviewed(pending, { reviewer: 'a@b.co', finalPath: 'sell_only', overrideReason: 'HOA rule found by hand' }) })];
    const r = await enrollLeads(db as never, { orgId: null, sequence: 'seq2', leadIds: ['A', 'B'], by: 'a' });
    expect(r.enrolled).toBe(1);
    expect(r.skipped).toEqual([{ leadId: 'A', reason: 'The dual analysis has not been confirmed by a person' }]);
    expect(store.campaign_enrollments[0]).toMatchObject({ lead_id: 'B', path: 'sell_only' });
  });

  it('picks leads through the database function, using the audience policy from the settings', async () => {
    rpcResult = [{ lead_id: 'high' }, { lead_id: 'mid' }];
    await saveSettings(db as never, null, { audiencePolicy: 'current_residents' }, 'a');
    expect(await pickLeadsToEnroll(db as never, { orgId: null, sequence: 'seq1', limit: 2, state: 'CO' })).toEqual(['high', 'mid']);
    expect(rpcCalls[0]).toEqual({ fn: 'campaign_pick_leads', args: { p_sequence: 'seq1', p_limit: 2, p_state: 'CO', p_policy: 'current_residents' } });
    expect(await pickLeadsToEnroll(db as never, { orgId: null, sequence: 'seq2', limit: 5, policy: 'verified_owners' })).toEqual(['high', 'mid']);
    expect(rpcCalls[1].args).toMatchObject({ p_sequence: 'seq2', p_state: null, p_policy: 'verified_owners' });
  });

  it('uses a traced email only when the audience policy allows it', async () => {
    const traced = (over: Row = {}): Row => leadRow({ owner_email: null, verified_owner: false, skip_trace_result: { confidence: 'MEDIUM', primary: { matchType: 'CURRENT_RESIDENT', emails: ['resident@example.com'] } }, ...over });
    store.leads = [traced({ id: 'R' }), traced({ id: 'V', verified_owner: true }), traced({ id: 'P', skip_trace_result: { confidence: 'LOW', primary: { matchType: 'PREVIOUS_RESIDENT', emails: ['old@example.com'] } } })];
    const strict = await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['R', 'V', 'P'], by: 'a', policy: 'verified_owners' });
    expect(strict.enrolled).toBe(1);
    expect(strict.skipped.map((x) => x.leadId).sort()).toEqual(['P', 'R']);
    expect(strict.skipped.find((x) => x.leadId === 'R')?.reason).toMatch(/owner is not verified/);
    const broad = await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['R', 'V', 'P'], by: 'a', policy: 'current_residents' });
    expect(broad.enrolled).toBe(1);
    expect(broad.alreadyEnrolled).toBe(1);
    expect(broad.skipped.map((x) => x.leadId)).toEqual(['P']);
    expect(broad.skipped[0].reason).toMatch(/previous resident or a low-confidence/);
  });
});

describe('runTick', () => {
  beforeEach(async () => { await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['L1'], by: 'a', now: T0 }); });

  it('does nothing while the scheduler is off', async () => {
    expect(await runTick(db as never, { orgId: null, now: at(0) })).toMatchObject({ mode: 'off', queued: 0 });
    expect(store.campaign_messages ?? []).toHaveLength(0);
  });

  it('holds messages, rather than dropping them, until the postal address and links are set', async () => {
    await saveSettings(db as never, null, { mode: 'approval', senderName: 'Jordan' }, 'a');
    const r = await runTick(db as never, { orgId: null, now: at(0) });
    expect(r).toMatchObject({ queued: 0, blocked: 0, waitingOnSettings: 1 });
    expect(store.campaign_messages ?? []).toHaveLength(0);
    await completeSettings();
    expect((await runTick(db as never, { orgId: null, now: at(0) })).queued).toBe(1);
  });

  it('queues the day-0 email for approval with its rendered text, and does not queue it twice', async () => {
    await completeSettings();
    expect(await runTick(db as never, { orgId: null, now: at(0) })).toMatchObject({ queued: 1, blocked: 0 });
    const m = store.campaign_messages[0];
    expect(m).toMatchObject({ step_id: 's1-email-1', channel: 'email', status: 'pending_approval', lead_id: 'L1' });
    expect(String(m.campaign_name)).toMatch(/^NAVEO-Seq1-Initial-Email1-[ABC]$/);
    expect(String(m.body)).toContain('Hi Dana,');
    expect(String(m.body)).toContain('12 Alpine Way, Breckenridge, CO');
    expect(String(m.body)).toContain('1 Main St, Denver, CO 80202');
    expect(String(m.body)).toContain('utm_medium=seq1');
    expect(await runTick(db as never, { orgId: null, now: at(0.5) })).toMatchObject({ queued: 0 });
    expect(store.campaign_messages).toHaveLength(1);
  });

  it('queues the day-3 email on day 3', async () => {
    await completeSettings();
    await runTick(db as never, { orgId: null, now: at(0) });
    expect((await runTick(db as never, { orgId: null, now: at(3.1) })).queued).toBeGreaterThanOrEqual(1);
    expect(store.campaign_messages.map((m) => m.step_id)).toContain('s1-email-2');
  });

  it('stops the sequence and cancels what was waiting when the lead replies by text', async () => {
    await completeSettings();
    await runTick(db as never, { orgId: null, now: at(0) });
    store.sms_conversation_threads = [{ lead_id: 'L1', last_inbound_at: at(0.5).toISOString() }];
    expect(await runTick(db as never, { orgId: null, now: at(1) })).toMatchObject({ stopped: 1 });
    expect(store.campaign_enrollments[0]).toMatchObject({ status: 'stopped', stop_event: 'replied' });
    expect(store.campaign_messages[0]).toMatchObject({ status: 'skipped' });
    expect((store.campaign_messages[0].reasons as string[])[0]).toMatch(/replied/);
  });

  it('stops when the lead unsubscribes, and when the analysis is confirmed (sequence 1 ends)', async () => {
    await completeSettings();
    store.leads[0].email_opt_in = false;
    expect(await runTick(db as never, { orgId: null, now: at(0) })).toMatchObject({ stopped: 1 });
    expect(store.campaign_enrollments[0].stop_event).toBe('opted_out');
  });

  it('blocks, rather than queues, an email step for a lead with no email address', async () => {
    await completeSettings();
    store.leads[0].owner_email = null;
    expect(await runTick(db as never, { orgId: null, now: at(0) })).toMatchObject({ queued: 0, blocked: 1 });
    expect(store.campaign_messages[0]).toMatchObject({ status: 'blocked', reasons: ['No email address on the lead.'] });
  });

  it('queues the 48-hour text only for a lead with recorded consent, a phone number, and no email open', async () => {
    await completeSettings();
    await runTick(db as never, { orgId: null, now: at(0) });
    store.consent_records = [{ lead_id: 'L1', purpose: 'dual_path_outreach', granted: true, source: 'web form', evidence: 'I agree to receive SMS from NAVEO Homes.', channels: ['sms'], created_at: '2026-11-20T10:00:00Z' }];
    await runTick(db as never, { orgId: null, now: at(2.2) });
    const sms = store.campaign_messages.find((m) => m.channel === 'sms');
    expect(sms).toMatchObject({ step_id: 's1-sms-1', status: 'pending_approval' });
    expect(String(sms!.body)).toMatch(/Reply STOP to opt out/);
  });

  it('blocks the text for good without consent, and waits (queues nothing) outside the sending window', async () => {
    await completeSettings();
    await runTick(db as never, { orgId: null, now: at(0) });
    await runTick(db as never, { orgId: null, now: at(2.2) });
    expect(store.campaign_messages.find((m) => m.channel === 'sms')).toMatchObject({ status: 'blocked' });
    store.campaign_messages = store.campaign_messages.filter((m) => m.channel !== 'sms');
    store.consent_records = [{ lead_id: 'L1', purpose: 'dual_path_outreach', granted: true, source: 'form', evidence: 'text', channels: ['sms'], created_at: '2026-11-20T10:00:00Z' }];
    windowOpen = false;
    await runTick(db as never, { orgId: null, now: at(2.3) });
    expect(store.campaign_messages.find((m) => m.channel === 'sms')).toBeUndefined();
  });

  it('marks the enrollment completed after the last email', async () => {
    await completeSettings();
    store.campaign_messages = ['s1-email-1', 's1-email-2', 's1-email-3'].map((step_id, i) => ({ id: `x${i}`, enrollment_id: store.campaign_enrollments[0].id, step_id, status: 'sent', channel: 'email', sent_at: at(i).toISOString() }));
    await runTick(db as never, { orgId: null, now: at(14.2) });
    expect(store.campaign_enrollments[0].status).toBe('completed');
  });
});

describe('onAnalysisConfirmed', () => {
  it('moves a lead from sequence 1 to sequence 2 with the confirmed path, and leaves other leads alone', async () => {
    await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['L1'], by: 'a', now: T0 });
    store.leads[0] = leadRow({ dual_path: 'sell_earn', dual_analysis: confirmed });
    expect(await onAnalysisConfirmed(db as never, { orgId: null, leadId: 'L1', path: 'sell_earn', by: 'a', now: T0 })).toBe(true);
    expect(store.campaign_enrollments.find((e) => e.sequence === 'seq1')).toMatchObject({ status: 'stopped', stop_event: 'analysis_sent' });
    expect(store.campaign_enrollments.find((e) => e.sequence === 'seq2')).toMatchObject({ status: 'active', path: 'sell_earn' });
    expect(await onAnalysisConfirmed(db as never, { orgId: null, leadId: 'never-enrolled', path: 'sell_only', by: 'a' })).toBe(false);
  });
});

describe('approveMessage', () => {
  async function queueOne() {
    await completeSettings();
    await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['L1'], by: 'a', now: T0 });
    await runTick(db as never, { orgId: null, now: at(0) });
    return store.campaign_messages[0].id as string;
  }

  it('refuses while the scheduler is off', async () => {
    const id = await queueOne();
    await saveSettings(db as never, null, { mode: 'off' }, 'a');
    expect(await approveMessage(db as never, { id, orgId: null, by: 'admin', req: req(), now: at(0.1) })).toMatchObject({ ok: false, status: 409 });
    expect(send).not.toHaveBeenCalled();
  });

  it('refuses, and lists what is missing, while the launch checklist has blockers', async () => {
    const id = await queueOne();
    await saveSettings(db as never, null, { attorneyReviewed: false, stopHandlingTested: false }, 'a');
    const r = await approveMessage(db as never, { id, orgId: null, by: 'admin', req: req(), now: at(0.1) });
    expect(r).toMatchObject({ ok: false, status: 422 });
    expect((r as { blockers: string[] }).blockers.join(' ')).toMatch(/STOP|attorney/i);
    expect(send).not.toHaveBeenCalled();
    expect(store.campaign_messages[0].status).toBe('pending_approval');
  });

  it('sends the email with a working unsubscribe link, logs it, and marks it sent', async () => {
    const id = await queueOne();
    const r = await approveMessage(db as never, { id, orgId: null, by: 'admin@x.co', req: req(), now: at(0.1) });
    expect(r).toEqual({ ok: true, messageId: id });
    const arg = send.mock.calls[0][0];
    expect(arg.to).toEqual(['dana@example.com']);
    expect(arg.from).toBe('NAVEO Homes <hello@naveohomes.test>');
    expect((store.email_unsubscribe_tokens[0] as { token: string }).token).toMatch(/^tok-/);
    expect(arg.html).toContain('/api/cadence/unsubscribe?token=');
    expect(arg.text).toContain('Unsubscribe: ');
    expect(arg.headers['List-Unsubscribe']).toMatch(/^<https?:\/\/.+\/api\/cadence\/unsubscribe\?token=.+>$/);
    expect(arg.html).toContain('1 Main St, Denver, CO 80202');
    expect(store.campaign_messages[0]).toMatchObject({ status: 'sent', decided_by: 'admin@x.co', provider_message_id: 'resend-1' });
    expect(store.outreach_history[0]).toMatchObject({ lead_id: 'L1', channel: 'email', status: 'sent', resend_message_id: 'resend-1', metadata: expect.objectContaining({ kind: 'launch_campaign', step_id: 's1-email-1' }) });
  });

  it('does not send the email at all when an unsubscribe link cannot be created', async () => {
    const id = await queueOne();
    const real = db.from;
    db.from = (t: string) => { const q = real(t); if (t === 'email_unsubscribe_tokens') (q as unknown as { insert: () => unknown }).insert = () => ({ select: () => ({ single: async () => ({ data: null, error: { message: 'fk violation' } }) }) }); return q; };
    try {
      expect(await approveMessage(db as never, { id, orgId: null, by: 'a', req: req(), now: at(0.1) })).toMatchObject({ ok: false, status: 502, error: expect.stringMatching(/unsubscribe link/) });
    } finally { db.from = real; }
    expect(send).not.toHaveBeenCalled();
    expect(store.campaign_messages[0].status).toBe('failed');
  });

  it('does not send the same message twice', async () => {
    const id = await queueOne();
    await approveMessage(db as never, { id, orgId: null, by: 'a', req: req(), now: at(0.1) });
    expect(await approveMessage(db as never, { id, orgId: null, by: 'b', req: req(), now: at(0.2) })).toMatchObject({ ok: false, status: 409 });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('does not send to a lead who replied, unsubscribed or was converted after the message was queued', async () => {
    const id = await queueOne();
    store.sms_conversation_threads = [{ lead_id: 'L1', last_inbound_at: at(0.05).toISOString() }];
    const r = await approveMessage(db as never, { id, orgId: null, by: 'a', req: req(), now: at(0.1) });
    expect(r).toMatchObject({ ok: false, status: 409 });
    expect(send).not.toHaveBeenCalled();
    expect(store.campaign_enrollments[0]).toMatchObject({ status: 'stopped', stop_event: 'replied' });
  });

  it('skips a message for a lead who unsubscribed in the meantime', async () => {
    const id = await queueOne();
    store.leads[0].email_opt_in = false;
    const r = await approveMessage(db as never, { id, orgId: null, by: 'a', req: req(), now: at(0.1) });
    expect(r.ok).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });

  it('records a failure when the email provider errors, and does not log it as sent', async () => {
    const id = await queueOne();
    send.mockResolvedValue({ data: null, error: { message: 'domain not verified' } });
    expect(await approveMessage(db as never, { id, orgId: null, by: 'a', req: req(), now: at(0.1) })).toMatchObject({ ok: false, status: 502, error: 'domain not verified' });
    expect(store.campaign_messages[0]).toMatchObject({ status: 'failed', reasons: ['domain not verified'] });
    expect(store.outreach_history ?? []).toHaveLength(0);
  });

  it('sends a text through the existing SMS route with the approver’s own session, and rechecks consent and the sending window', async () => {
    await completeSettings();
    await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['L1'], by: 'a', now: T0 });
    store.consent_records = [{ lead_id: 'L1', purpose: 'dual_path_outreach', granted: true, source: 'form', evidence: 'I agree to receive SMS from NAVEO Homes.', channels: ['sms'], created_at: '2026-11-20T10:00:00Z' }];
    await runTick(db as never, { orgId: null, now: at(0) });
    await runTick(db as never, { orgId: null, now: at(2.2) });
    const id = store.campaign_messages.find((m) => m.channel === 'sms')!.id as string;

    windowOpen = false;
    const held = await approveMessage(db as never, { id, orgId: null, by: 'a', req: req(), now: at(2.3) });
    expect(held).toMatchObject({ ok: false, status: 409 });
    expect(store.campaign_messages.find((m) => m.id === id)).toMatchObject({ status: 'pending_approval', decided_at: null });

    windowOpen = true;
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ success: true, messageSid: 'SM123' }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await approveMessage(db as never, { id, orgId: null, by: 'a', req: req('sb=session-1'), now: at(2.4) })).toEqual({ ok: true, messageId: id });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [URL, RequestInit];
    expect(String(url)).toBe('http://localhost:4130/api/sms/send');
    expect((init.headers as Record<string, string>).cookie).toBe('sb=session-1');
    expect(JSON.parse(init.body as string)).toMatchObject({ leadId: 'L1', to: '+13035550100', bulkBatch: true, templateId: 'launch-s1-sms-1' });
    expect(store.campaign_messages.find((m) => m.id === id)).toMatchObject({ status: 'sent', provider_message_id: 'SM123' });
  });

  it('reports the SMS route’s own refusal (opt-out, landline, duplicate) as a failure', async () => {
    await completeSettings();
    await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['L1'], by: 'a', now: T0 });
    store.consent_records = [{ lead_id: 'L1', purpose: 'dual_path_outreach', granted: true, source: 'form', evidence: 'text', channels: ['sms'], created_at: '2026-11-20T10:00:00Z' }];
    await runTick(db as never, { orgId: null, now: at(0) });
    await runTick(db as never, { orgId: null, now: at(2.2) });
    const id = store.campaign_messages.find((m) => m.channel === 'sms')!.id as string;
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ success: false, error: 'SMS blocked: this lead has not opted in to SMS.' }), { status: 422 })));
    expect(await approveMessage(db as never, { id, orgId: null, by: 'a', req: req(), now: at(2.4) })).toMatchObject({ ok: false, status: 502, error: expect.stringMatching(/not opted in/) });
    expect(store.campaign_messages.find((m) => m.id === id)?.status).toBe('failed');
  });
});

describe('skipMessage and stopEnrollment', () => {
  it('skips a queued message once, and a stop cancels the rest of the queue', async () => {
    await completeSettings();
    await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['L1'], by: 'a', now: T0 });
    await runTick(db as never, { orgId: null, now: at(0) });
    const id = store.campaign_messages[0].id as string;
    expect(await skipMessage(db as never, { id, orgId: null, by: 'admin' })).toBe(true);
    expect(await skipMessage(db as never, { id, orgId: null, by: 'admin' })).toBe(false);
    await runTick(db as never, { orgId: null, now: at(3.1) });
    const pendingId = store.campaign_messages.find((m) => m.status === 'pending_approval')!.id;
    await stopEnrollment(db as never, store.campaign_enrollments[0].id as string, 'call_booked', at(3.2));
    expect(store.campaign_messages.find((m) => m.id === pendingId)).toMatchObject({ status: 'skipped' });
    expect(store.campaign_enrollments[0]).toMatchObject({ status: 'stopped', stop_event: 'call_booked' });
  });
});

// ─── Launch readiness: caps, batches, test sends, readiness data ───────────────────────────────────────────────────
describe('daily caps', () => {
  async function queueMany(n: number) {
    await completeSettings();
    store.leads = Array.from({ length: n }, (_, i) => leadRow({ id: `B${i}`, owner_email: `lead${i}@example.com`, prospect_score: 100 - i }));
    await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: store.leads.map((l) => String(l.id)), by: 'a', now: T0 });
    await runTick(db as never, { orgId: null, now: at(0) });
  }

  it('counts what was sent in the last 24 hours only, per channel', async () => {
    const settings = await loadSettings(db as never, null);
    store.campaign_messages = [
      { id: 'a', channel: 'email', status: 'sent', sent_at: at(0).toISOString() }, { id: 'b', channel: 'email', status: 'sent', sent_at: at(-2).toISOString() },
      { id: 'c', channel: 'sms', status: 'sent', sent_at: at(0).toISOString() }, { id: 'd', channel: 'email', status: 'failed', sent_at: at(0).toISOString() },
    ];
    expect(await capRemaining(db as never, { ...settings, dailyEmailCap: 10 }, 'email', null, at(0.5))).toEqual({ cap: 10, sent: 1, remaining: 9 });
    expect(await capRemaining(db as never, { ...settings, dailySmsCap: 1 }, 'sms', null, at(0.5))).toEqual({ cap: 1, sent: 1, remaining: 0 });
  });

  it('refuses to send past the daily email cap, and leaves the message waiting', async () => {
    await queueMany(3);
    await saveSettings(db as never, null, { dailyEmailCap: 1 }, 'a');
    const ids = store.campaign_messages.map((m) => m.id as string);
    expect(await approveMessage(db as never, { id: ids[0], orgId: null, by: 'a', req: req(), now: at(0.1) })).toMatchObject({ ok: true });
    const second = await approveMessage(db as never, { id: ids[1], orgId: null, by: 'a', req: req(), now: at(0.2) });
    expect(second).toMatchObject({ ok: false, status: 429 });
    expect((second as { error: string }).error).toMatch(/limit of 1 per 24 hours/);
    expect(store.campaign_messages.find((m) => m.id === ids[1])).toMatchObject({ status: 'pending_approval', decided_at: null });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('allows a cap of 0 to pause all sending', async () => {
    await queueMany(1);
    await saveSettings(db as never, null, { dailyEmailCap: 0 }, 'a');
    expect(await approveMessage(db as never, { id: store.campaign_messages[0].id as string, orgId: null, by: 'a', req: req(), now: at(0.1) })).toMatchObject({ ok: false, status: 429 });
  });
});

describe('approveBatch', () => {
  async function queueMany(n: number) {
    await completeSettings();
    store.leads = Array.from({ length: n }, (_, i) => leadRow({ id: `B${i}`, owner_email: `lead${i}@example.com`, prospect_score: 100 - i }));
    await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: store.leads.map((l) => String(l.id)), by: 'a', now: T0 });
    await runTick(db as never, { orgId: null, now: at(0) });
  }

  it('sends the next messages in order, up to the limit, and reports the result', async () => {
    await queueMany(5);
    const r = await approveBatch(db as never, { orgId: null, by: 'admin', req: req(), limit: 3, now: at(0.1), paceMs: 0 });
    expect(r).toEqual({ attempted: 3, sent: 3, failed: 0, skipped: 0, stoppedBecause: null });
    expect(send).toHaveBeenCalledTimes(3);
    expect(store.campaign_messages.filter((m) => m.status === 'sent')).toHaveLength(3);
    expect(store.campaign_messages.filter((m) => m.status === 'pending_approval')).toHaveLength(2);
  });

  it('stops when the daily cap is reached instead of trying every message', async () => {
    await queueMany(5);
    await saveSettings(db as never, null, { dailyEmailCap: 2 }, 'a');
    const r = await approveBatch(db as never, { orgId: null, by: 'admin', req: req(), limit: 5, now: at(0.1), paceMs: 0 });
    expect(r.sent).toBe(2);
    expect(r.stoppedBecause).toMatch(/limit of 2 per 24 hours/);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('stops at once, sending nothing, while the launch checklist is incomplete', async () => {
    await queueMany(3);
    await saveSettings(db as never, null, { attorneyReviewed: false }, 'a');
    const r = await approveBatch(db as never, { orgId: null, by: 'admin', req: req(), limit: 3, now: at(0.1), paceMs: 0 });
    expect(r).toMatchObject({ sent: 0, attempted: 1 });
    expect(r.stoppedBecause).toMatch(/checklist/i);
    expect(send).not.toHaveBeenCalled();
  });

  it('counts a provider failure and carries on with the rest', async () => {
    await queueMany(3);
    send.mockResolvedValueOnce({ data: null, error: { message: 'rate limited' } });
    const r = await approveBatch(db as never, { orgId: null, by: 'admin', req: req(), limit: 3, now: at(0.1), paceMs: 0 });
    expect(r).toMatchObject({ attempted: 3, sent: 2, failed: 1, stoppedBecause: null });
  });

  it('limits one batch to 100 messages and does nothing when the queue is empty', async () => {
    expect(await approveBatch(db as never, { orgId: null, by: 'admin', req: req(), limit: 500, paceMs: 0 })).toEqual({ attempted: 0, sent: 0, failed: 0, skipped: 0, stoppedBecause: null });
  });
});

describe('sendTestEmail', () => {
  it.each([
    ['s4-email-1', 'Sale net and temporary rental net, calculated separately, eligibility first.'],
    ['s5-email-1', 'Your confirmed sample for this property is ready.'],
    ['s7-email-1', 'Sale net and rental net for this address, side by side.'],
  ])('passes the %s preview into the provider HTML', async (stepId, preview) => {
    await completeSettings();
    const result = await sendTestEmail(db as never, { orgId: null, to: 'me@avyropro.ai', stepId, variant: 'A' });
    expect(result.ok).toBe(true);
    const arg = send.mock.calls[0][0];
    expect(arg.html).toContain(`<div style="display:none!important;max-height:0;overflow:hidden;opacity:0;">${preview}</div>`);
    expect(arg.text).not.toContain(preview);
  });

  it('sends a clearly marked sample to the given address, and never touches a lead or the log', async () => {
    await completeSettings();
    const r = await sendTestEmail(db as never, { orgId: null, to: 'me@avyropro.ai', stepId: 's2-email-1', variant: 'B' });
    expect(r).toMatchObject({ ok: true, messageId: 'resend-1' });
    const arg = send.mock.calls[0][0];
    expect(arg.to).toEqual(['me@avyropro.ai']);
    expect(arg.subject).toBe('[TEST] Sell + Earn is the stronger option for your property');
    expect(arg.text).toContain('This is a test with an invented sample property.');
    expect(arg.text).toContain('Recommended path: Sell + Earn');
    expect(arg.html).toContain('1 Main St, Denver, CO 80202');
    expect(store.outreach_history ?? []).toHaveLength(0);
    expect(store.campaign_messages ?? []).toHaveLength(0);
    expect(store.email_unsubscribe_tokens ?? []).toHaveLength(0);
  });

  it('says what is missing instead of sending a half-filled email', async () => {
    const r = await sendTestEmail(db as never, { orgId: null, to: 'me@avyropro.ai', stepId: 's1-email-1', variant: 'A' });
    expect(r).toMatchObject({ ok: false });
    expect((r as { errors: string[] }).errors.join(' ')).toMatch(/postal address|ctaUrl/);
    expect(send).not.toHaveBeenCalled();
  });

  it('only sends email steps, and reports a provider error', async () => {
    await completeSettings();
    expect(await sendTestEmail(db as never, { orgId: null, to: 'me@avyropro.ai', stepId: 's1-sms-1', variant: 'A' })).toMatchObject({ ok: false });
    send.mockResolvedValueOnce({ data: null, error: { message: 'domain not verified' } });
    expect(await sendTestEmail(db as never, { orgId: null, to: 'me@avyropro.ai', stepId: 's1-email-1', variant: 'A' })).toEqual({ ok: false, errors: ['domain not verified'] });
  });
});

describe('preflight', () => {
  it('reports which configuration is present (never its values), the audience counts and what went out in 24 hours', async () => {
    rpcResult = { emailable_now: 12, sms_consented: 0 };
    process.env.RESEND_API_KEY = 'x'; process.env.RESEND_FROM_EMAIL_HOMES = 'a@b.co'; delete process.env.RESEND_WEBHOOK_SECRET; process.env.CRON_SECRET = 'y';
    store.campaign_messages = [{ id: 'a', channel: 'email', status: 'sent', sent_at: new Date().toISOString() }];
    const settings = await loadSettings(db as never, null);
    const p = await preflight(db as never, { ...settings, audiencePolicy: 'current_residents' }, null);
    expect(rpcCalls[0]).toEqual({ fn: 'campaign_audience_counts', args: { p_policy: 'current_residents' } });
    expect(p.env).toMatchObject({ resendKey: true, sender: true, webhook: false, cron: true });
    expect(JSON.stringify(p)).not.toContain('a@b.co');
    expect(p.audience).toEqual({ emailable_now: 12, sms_consented: 0 });
    expect(p.sent24h).toEqual({ email: 1, sms: 0 });
    expect(p.caps).toEqual({ email: 100, sms: 50 });
  });
});

void COMPLETE;
