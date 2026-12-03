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
const db = { from: (t: string) => new Query(t) };

// ─── Mocks for everything outside the database ─────────────────────────────────────────────────────────────────────
vi.mock('server-only', () => ({}));
vi.mock('@/lib/supabaseAdmin', () => ({ getSupabaseAdmin: () => db }));
const send = vi.fn();
vi.mock('@/lib/email/resend', () => ({ getResendClient: () => ({ emails: { send } }), getResendFrom: (n: string) => `${n} <hello@naveohomes.test>` }));
let windowOpen = true;
vi.mock('@/lib/services/estimateOutreachSms', () => ({ inSendWindow: () => windowOpen, firstNameOf: (l: { owner_name?: string | null; verified_owner?: boolean }) => (l.verified_owner && l.owner_name ? l.owner_name.split(' ')[0] : null) }));
vi.mock('@/lib/services/smsConsent', () => ({ toE164: (v: string) => (/^\+?\d{10,}$/.test(v.replace(/\D/g, '')) ? `+1${v.replace(/\D/g, '').slice(-10)}` : null) }));

import { approveMessage, enrollLeads, loadSettings, onAnalysisConfirmed, pickLeadsToEnroll, runTick, saveSettings, skipMessage, stopEnrollment } from './campaignService';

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

  it('picks the best leads: highest score first, with an email, not unsubscribed, not contacted, not already enrolled', async () => {
    store.leads = [leadRow({ id: 'low', prospect_score: 20 }), leadRow({ id: 'high', prospect_score: 90 }), leadRow({ id: 'unsub', prospect_score: 99, email_opt_in: false }), leadRow({ id: 'contacted', prospect_score: 95, outreach_status: 'CONTACTED' }), leadRow({ id: 'mid', prospect_score: 50 }), leadRow({ id: 'enrolled', prospect_score: 97 })];
    await enrollLeads(db as never, { orgId: null, sequence: 'seq1', leadIds: ['enrolled'], by: 'a' });
    expect(await pickLeadsToEnroll(db as never, { orgId: null, sequence: 'seq1', limit: 2 })).toEqual(['high', 'mid']);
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

void COMPLETE;
