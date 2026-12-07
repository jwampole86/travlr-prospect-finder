import 'server-only';
import type { NextRequest } from 'next/server';
import { BRAND } from '@/config/brand';
import { OUTREACH_BRANDS, outreachBrandFor } from '@/lib/brands';
import { getResendClient, getResendFrom } from '@/lib/email/resend';
import { firstNameOf, inSendWindow } from '@/lib/services/estimateOutreachSms';
import { toE164 } from '@/lib/services/smsConsent';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { EMAIL_REASON_TEXT, resolveEmail, type AudiencePolicy } from './campaignAudience';
import { buildCampaignEmail } from './campaignEmail';
import { evaluateEnrollment, stopEventFor, type RunnerEnrollment, type RunnerLead } from './campaignRunner';
import { DEFAULT_SETTINGS, SETTING_COLUMNS, readinessFor, type CampaignSettings } from './campaignSettings';
import { CAMPAIGN_STEPS_BY_ID, launchBlockers, renderLaunchStep, smsDecision, smsKindFor, type CampaignStep, type SequenceId, type StopEvent, type Variant } from './launchCampaign';
import { LAUNCH_TEMPLATES_BY_ID } from './launchTemplates';
import { METHODOLOGY_PATH, isSendable, type DualAnalysisRecord } from './leadDualAnalysis';
import { buildFromInputs } from './draft';
import type { DualPath } from './pathRecommendation';
import { markReviewed } from './leadDualAnalysis';

/**
 * The scheduler's database side: settings, enrollment, the tick that queues due messages for approval, and the approve-and-send path. In approval
 * mode nothing is sent except by a person approving one queued message, and only once the launch checklist has no blockers. Every safety rule is
 * checked twice: when the message is queued and again at the moment it is approved.
 */

type Db = ReturnType<typeof getSupabaseAdmin>;
type Row = Record<string, unknown>;

const DAY = 86_400_000;
const LEAD_COLUMNS = 'id, owner_email, verified_owner, ownership_record_verified, skip_trace_result, contact_phone, email_opt_in, sms_opt_in, sms_opted_out_at, state, city, price_type, street_address, address, owner_name, contact_name, verified_owner, deal_closed, prospect_score, last_contacted_at, dual_analysis, dual_path';
const chunk = <T,>(items: T[], size = 100): T[][] => Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));
const scoped = <Q,>(q: Q, orgId: string | null): Q => (orgId ? (q as unknown as { eq: (c: string, v: string) => Q }).eq('organization_id', orgId) : q);

// ─── Settings ────────────────────────────────────────────────────────────────

export async function loadSettings(db: Db, orgId: string | null): Promise<CampaignSettings> {
  const { data } = await scoped(db.from('campaign_settings').select('*'), orgId).limit(1).maybeSingle();
  if (!data) return { ...DEFAULT_SETTINGS };
  const r = data as Row;
  return {
    mode: r.mode === 'approval' ? 'approval' : 'off', senderName: String(r.sender_name ?? ''), analysisRequestUrl: String(r.analysis_request_url ?? ''), bookingUrl: String(r.booking_url ?? ''),
    postalAddress: String(r.postal_address ?? ''), smsOptInFormLive: r.sms_opt_in_form_live === true, stopHandlingTested: r.stop_handling_tested === true,
    attorneyReviewed: r.attorney_reviewed === true, utmLinksChecked: r.utm_links_checked === true,
    audiencePolicy: r.audience_policy === 'current_residents' ? 'current_residents' : 'verified_owners',
    dailyEmailCap: Number.isInteger(r.daily_email_cap) ? (r.daily_email_cap as number) : DEFAULT_SETTINGS.dailyEmailCap,
    dailySmsCap: Number.isInteger(r.daily_sms_cap) ? (r.daily_sms_cap as number) : DEFAULT_SETTINGS.dailySmsCap,
  };
}

export async function saveSettings(db: Db, orgId: string | null, patch: Partial<CampaignSettings>, by: string): Promise<void> {
  const row: Row = { updated_by: by, updated_at: new Date().toISOString() };
  for (const [key, value] of Object.entries(patch)) row[SETTING_COLUMNS[key as keyof CampaignSettings]] = value === '' ? null : value;
  const { data: existing } = await scoped(db.from('campaign_settings').select('organization_id'), orgId).limit(1).maybeSingle();
  const { error } = existing
    ? await db.from('campaign_settings').update(row).eq('organization_id', (existing as Row).organization_id as string)
    : await db.from('campaign_settings').insert({ ...row, ...(orgId ? { organization_id: orgId } : {}) });
  if (error) throw new Error(error.message);
}

export const effectiveReadiness = (s: CampaignSettings) => readinessFor(s, process.env.COMPANY_POSTAL_ADDRESS);

// ─── Enrollment ──────────────────────────────────────────────────────────────

export interface EnrollResult { enrolled: number; alreadyEnrolled: number; skipped: Array<{ leadId: string; reason: string }> }

/**
 * Enrolls leads in sequence 1 (owner outreach) or sequence 2 (analysis delivery, which needs a confirmed analysis). Leads already enrolled in that
 * sequence are left as they are. Sequence 3 is not scheduled here: agents are partners, not leads, and are emailed from the Partners tab.
 */
export async function enrollLeads(db: Db, opts: { orgId: string | null; sequence: 'seq1' | 'seq2'; leadIds: string[]; by: string; now?: Date; policy?: AudiencePolicy }): Promise<EnrollResult> {
  const result: EnrollResult = { enrolled: 0, alreadyEnrolled: 0, skipped: [] };
  const policy = opts.policy ?? (await loadSettings(db, opts.orgId)).audiencePolicy;
  const startedAt = (opts.now ?? new Date()).toISOString();
  for (const ids of chunk([...new Set(opts.leadIds)])) {
    const { data: leads } = await scoped(db.from('leads').select('id, owner_email, verified_owner, ownership_record_verified, skip_trace_result, dual_path, dual_analysis, email_opt_in'), opts.orgId).in('id', ids);
    const found = new Map((leads ?? []).map((l) => [String((l as Row).id), l as Row]));
    const { data: existing } = await db.from('campaign_enrollments').select('lead_id').eq('sequence', opts.sequence).in('lead_id', ids);
    const have = new Set((existing ?? []).map((e) => String((e as Row).lead_id)));
    const rows: Row[] = [];
    for (const id of ids) {
      const l = found.get(id);
      if (!l) { result.skipped.push({ leadId: id, reason: 'Lead not found' }); continue; }
      if (have.has(id)) { result.alreadyEnrolled++; continue; }
      const choice = resolveEmail(l as never, policy);
      if (choice.email === null) { result.skipped.push({ leadId: id, reason: EMAIL_REASON_TEXT[choice.reason] }); continue; }
      if (l.email_opt_in === false) { result.skipped.push({ leadId: id, reason: 'Unsubscribed from email' }); continue; }
      if (opts.sequence === 'seq2' && !isSendable(l.dual_analysis as DualAnalysisRecord | null)) { result.skipped.push({ leadId: id, reason: 'The dual analysis has not been confirmed by a person' }); continue; }
      if (opts.sequence === 'seq1' && l.dual_path) { result.skipped.push({ leadId: id, reason: 'Already has a confirmed analysis: enroll in sequence 2 instead' }); continue; }
      rows.push({ lead_id: id, sequence: opts.sequence, started_at: startedAt, enrolled_by: opts.by, path: opts.sequence === 'seq2' ? l.dual_path : null, ...(opts.orgId ? { organization_id: opts.orgId } : {}) });
    }
    if (rows.length > 0) {
      const { error } = await db.from('campaign_enrollments').insert(rows);
      if (error) throw new Error(error.message);
      result.enrolled += rows.length;
    }
  }
  return result;
}

/** The best leads to start sequence 1 or 2 with: highest prospect score first, with an email, not unsubscribed and not already in that sequence. */
export async function pickLeadsToEnroll(db: Db, opts: { orgId: string | null; sequence: 'seq1' | 'seq2'; limit: number; state?: string; policy?: AudiencePolicy }): Promise<string[]> {
  const policy = opts.policy ?? (await loadSettings(db, opts.orgId)).audiencePolicy;
  const { data, error } = await db.rpc('campaign_pick_leads', { p_sequence: opts.sequence, p_limit: opts.limit, p_state: opts.state ?? null, p_policy: policy });
  if (error) throw new Error(error.message);
  return ((data ?? []) as Array<{ lead_id: string }>).map((r) => String(r.lead_id));
}

/** When a person confirms an analysis, a lead in sequence 1 moves to sequence 2. A lead that was never in sequence 1 is not enrolled automatically. */
export async function onAnalysisConfirmed(db: Db, opts: { orgId: string | null; leadId: string; path: DualPath; by: string; now?: Date }): Promise<boolean> {
  const { data: seq1 } = await db.from('campaign_enrollments').select('id').eq('lead_id', opts.leadId).eq('sequence', 'seq1').eq('status', 'active').maybeSingle();
  if (!seq1) return false;
  await stopEnrollment(db, (seq1 as Row).id as string, 'analysis_sent');
  const r = await enrollLeads(db, { orgId: opts.orgId, sequence: 'seq2', leadIds: [opts.leadId], by: opts.by, now: opts.now });
  return r.enrolled > 0;
}

/** Ends an enrollment and cancels anything still waiting for approval, so a queued message never goes out after the person said stop. */
export async function stopEnrollment(db: Db, enrollmentId: string, event: StopEvent, now = new Date()): Promise<void> {
  const at = now.toISOString();
  await db.from('campaign_enrollments').update({ status: 'stopped', stop_event: event, stopped_at: at }).eq('id', enrollmentId).eq('status', 'active');
  await db.from('campaign_messages').update({ status: 'skipped', reasons: [`Sequence stopped: ${event.replace(/_/g, ' ')}.`], decided_at: at, decided_by: 'scheduler' }).eq('enrollment_id', enrollmentId).eq('status', 'pending_approval');
}

// ─── Snapshot: everything the decision needs about a lead ────────────────────

interface EnrollmentRow { id: string; lead_id: string; sequence: SequenceId; started_at: string; path: DualPath | null; organization_id: string | null }
interface Snapshot { lead: RunnerLead; row: Row; record: DualAnalysisRecord | null }

async function loadSnapshots(db: Db, enrollments: EnrollmentRow[], now: Date, policy: AudiencePolicy): Promise<Map<string, Snapshot>> {
  const leadIds = [...new Set(enrollments.map((e) => e.lead_id))];
  const enrollmentIds = enrollments.map((e) => e.id);
  const rows = new Map<string, Row>();
  const dnc = new Set<string>();
  const consent = new Map<string, Row>();
  const inbound = new Map<string, string>();
  const history: Row[] = [];
  const messages: Row[] = [];
  const since = new Date(now.getTime() - 45 * DAY).toISOString();

  for (const ids of chunk(leadIds)) {
    const [leads, enrich, consents, threads, hist] = await Promise.all([
      db.from('leads').select(LEAD_COLUMNS).in('id', ids),
      db.from('lead_enrichments').select('lead_id, do_not_contact').in('lead_id', ids),
      db.from('consent_records').select('lead_id, granted, source, evidence, channels, created_at').eq('purpose', 'dual_path_outreach').in('lead_id', ids).order('created_at', { ascending: false }),
      db.from('sms_conversation_threads').select('lead_id, last_inbound_at').in('lead_id', ids).not('last_inbound_at', 'is', null),
      db.from('outreach_history').select('lead_id, channel, status, sent_at, opened_at, metadata').in('lead_id', ids).gte('sent_at', since),
    ]);
    for (const l of leads.data ?? []) rows.set(String((l as Row).id), l as Row);
    for (const e of enrich.data ?? []) if ((e as Row).do_not_contact === true) dnc.add(String((e as Row).lead_id));
    for (const c of consents.data ?? []) if (!consent.has(String((c as Row).lead_id))) consent.set(String((c as Row).lead_id), c as Row);
    for (const t of threads.data ?? []) {
      const id = String((t as Row).lead_id); const at = String((t as Row).last_inbound_at);
      if (!inbound.has(id) || at > inbound.get(id)!) inbound.set(id, at);
    }
    history.push(...((hist.data ?? []) as Row[]));
  }
  for (const ids of chunk(enrollmentIds)) {
    const { data } = await db.from('campaign_messages').select('enrollment_id, step_id, channel, status, sent_at').in('enrollment_id', ids);
    messages.push(...((data ?? []) as Row[]));
  }

  const out = new Map<string, Snapshot>();
  for (const e of enrollments) {
    const row = rows.get(e.lead_id);
    if (!row) continue;
    const startedAt = new Date(e.started_at);
    const mine = history.filter((h) => h.lead_id === e.lead_id);
    const sms = mine.filter((h) => h.channel === 'sms' && ['sent', 'delivered', 'queued'].includes(String(h.status)) && h.sent_at && new Date(String(h.sent_at)).getTime() >= now.getTime() - 30 * DAY);
    const emails = mine.filter((h) => h.channel === 'email' && h.opened_at);
    const sent = messages.filter((m) => m.enrollment_id === e.id && m.status === 'sent');
    const firstSms = sent.filter((m) => m.channel === 'sms' && m.sent_at).map((m) => String(m.sent_at)).sort()[0];
    const analysisEmail = sent.find((m) => m.step_id === 's2-email-1' && m.sent_at);
    const record = isSendable(row.dual_analysis as DualAnalysisRecord | null) ? (row.dual_analysis as DualAnalysisRecord) : null;
    const c = consent.get(e.lead_id);
    const latest = (items: Row[], key: string) => items.map((i) => String(i[key])).sort().pop();
    const lastSms = latest(sms, 'sent_at');
    const lastOpen = latest(emails, 'opened_at');
    const launchOpens = emails.filter((h) => (h.metadata as Row | null)?.kind === 'launch_campaign' && new Date(String(h.opened_at)).getTime() >= startedAt.getTime());
    const lastInbound = inbound.get(e.lead_id);
    const lead: RunnerLead = {
      id: e.lead_id,
      email: resolveEmail(row as never, policy).email,
      phone: toE164(String(row.contact_phone ?? '')) ?? null,
      emailOptedOut: row.email_opt_in === false,
      smsOptedOut: !!row.sms_opted_out_at,
      doNotContact: dnc.has(e.lead_id),
      dealClosed: row.deal_closed === true,
      replied: !!lastInbound && new Date(lastInbound).getTime() > startedAt.getTime(),
      analysisConfirmed: !!row.dual_path,
      smsConsent: c && c.granted === true && Array.isArray(c.channels) && (c.channels as string[]).includes('sms') ? { granted: true, at: String(c.created_at), source: String(c.source ?? ''), disclosure: String(c.evidence ?? '') } : null,
      inSendWindow: inSendWindow(String(row.state ?? '') || null, now),
      smsSentLast30Days: sms.length,
      lastSmsAt: lastSms ? new Date(lastSms) : null,
      lastEmailEngagementAt: lastOpen ? new Date(lastOpen) : null,
      emailEngaged: launchOpens.length > 0,
      firstSmsAt: firstSms ? new Date(firstSms) : null,
      smsReplied: !!lastInbound && new Date(lastInbound).getTime() > startedAt.getTime(),
      analysisEmailSentAt: analysisEmail ? new Date(String(analysisEmail.sent_at)) : null,
      // An open of the analysis email counts as a click: the nudge text is then held, which errs toward texting less.
      analysisLinkClicked: mine.some((h) => (h.metadata as Row | null)?.step_id === 's2-email-1' && !!h.opened_at),
      leadScore: typeof row.prospect_score === 'number' ? row.prospect_score : null,
      actionNeeded: false,
      lastContactAt: row.last_contacted_at ? new Date(String(row.last_contacted_at)) : null,
      agentEmailSentAt: null,
      agentReplied: false,
      analysisRequested: false,
    };
    out.set(e.id, { lead, row, record });
  }
  return out;
}

// ─── Rendering ───────────────────────────────────────────────────────────────

const addressOf = (row: Row) => [row.street_address ?? row.address, row.city, row.state].filter(Boolean).join(', ');

/** A renderer for one lead. The analysis link points at the public methodology page: there is no per-owner analysis page yet, and the numbers are in the email itself. */
function linksFor(settings: CampaignSettings, sequence: SequenceId) {
  return {
    ctaUrl: sequence === 'seq1' ? settings.analysisRequestUrl || undefined : `${BRAND.appUrl}${METHODOLOGY_PATH}`,
    secondaryUrl: settings.bookingUrl || undefined,
    postalAddress: settings.postalAddress || process.env.COMPANY_POSTAL_ADDRESS || undefined,
  };
}

function rendererFor(settings: CampaignSettings, snap: Snapshot, sequence: SequenceId) {
  const brand = outreachBrandFor(String(snap.row.price_type ?? '')) ?? OUTREACH_BRANDS.homes;
  const links = linksFor(settings, sequence);
  const contactName = firstNameOf({
    id: String(snap.row.id), address: null, city: null, state: null, zip: null, owner_name: (snap.row.owner_name as string | null) ?? null, contact_name: null, contact_phone: null,
    verified_owner: snap.row.verified_owner === true, verified_number: null, source: null, sms_opt_in: null, sms_opted_out_at: null,
  });
  return (step: CampaignStep, variant: Variant) => renderLaunchStep(step, variant, { contactName, address: addressOf(snap.row), senderName: settings.senderName, brand, record: snap.record }, links);
}

// ─── The tick ────────────────────────────────────────────────────────────────

export interface TickSummary { mode: string; enrollments: number; queued: number; blocked: number; waiting: number; stopped: number; completed: number; waitingOnSettings: number }

/** Decides what is due for every active enrollment and queues it for approval. Sends nothing. */
export async function runTick(db: Db, opts: { orgId: string | null; now?: Date; limit?: number }): Promise<TickSummary> {
  const now = opts.now ?? new Date();
  const settings = await loadSettings(db, opts.orgId);
  const summary: TickSummary = { mode: settings.mode, enrollments: 0, queued: 0, blocked: 0, waiting: 0, stopped: 0, completed: 0, waitingOnSettings: 0 };
  if (settings.mode === 'off') return summary;

  const { data } = await scoped(db.from('campaign_enrollments').select('id, lead_id, sequence, started_at, path, organization_id').eq('status', 'active'), opts.orgId).order('started_at').limit(opts.limit ?? 500);
  const enrollments = (data ?? []) as EnrollmentRow[];
  summary.enrollments = enrollments.length;
  if (enrollments.length === 0) return summary;
  const snaps = await loadSnapshots(db, enrollments, now, settings.audiencePolicy);

  const handled = new Map<string, string[]>();
  for (const ids of chunk(enrollments.map((e) => e.id))) {
    const { data: msgs } = await db.from('campaign_messages').select('enrollment_id, step_id').in('enrollment_id', ids);
    for (const m of msgs ?? []) handled.set(String((m as Row).enrollment_id), [...(handled.get(String((m as Row).enrollment_id)) ?? []), String((m as Row).step_id)]);
  }

  for (const e of enrollments) {
    const snap = snaps.get(e.id);
    if (!snap) continue;
    const enrollment: RunnerEnrollment = { id: e.id, sequence: e.sequence, startedAt: new Date(e.started_at), path: e.path };
    const ev = evaluateEnrollment({ enrollment, lead: snap.lead, now, handledStepIds: handled.get(e.id) ?? [], render: rendererFor(settings, snap, e.sequence) });
    if (ev.stop) { await stopEnrollment(db, e.id, ev.stop, now); summary.stopped++; continue; }
    for (const item of ev.items) {
      if (item.action === 'wait') {
        summary.waiting++;
        if (item.reasons.some((r) => /postal address|needs ctaUrl|needs secondaryUrl|not a valid URL/i.test(r))) summary.waitingOnSettings++;
        continue;
      }
      const campaignName = item.rendered?.campaignName ?? `NAVEO-${item.step.nameKey}-${item.variant}`;
      const { error } = await db.from('campaign_messages').insert({
        enrollment_id: e.id, lead_id: e.lead_id, step_id: item.step.id, variant: item.variant, channel: item.step.channel, campaign_name: campaignName,
        status: item.action === 'queue' ? 'pending_approval' : 'blocked', subject: item.rendered?.subject ?? null, preview_text: item.rendered?.previewText ?? null, body: item.rendered?.body ?? null, reasons: item.reasons,
        due_at: new Date(enrollment.startedAt.getTime() + item.step.delayMinutes * 60_000).toISOString(), ...(e.organization_id ? { organization_id: e.organization_id } : {}),
      });
      if (error && !/duplicate key/i.test(error.message)) throw new Error(error.message);
      if (!error) item.action === 'queue' ? summary.queued++ : summary.blocked++;
    }
    if (ev.complete) { await db.from('campaign_enrollments').update({ status: 'completed' }).eq('id', e.id).eq('status', 'active'); summary.completed++; }
  }
  return summary;
}

// ─── Approve and send ────────────────────────────────────────────────────────

export type ApproveResult = { ok: true; messageId: string } | { ok: false; status: number; error: string; blockers?: string[] };

/**
 * A person approves one queued message. The launch checklist must have no blockers and the mode must be approval. The safety checks run again at
 * this moment: a lead who replied, unsubscribed or left the sending window since the message was queued is not sent to.
 */
export async function approveMessage(db: Db, opts: { id: string; orgId: string | null; by: string; req: NextRequest; now?: Date }): Promise<ApproveResult> {
  const now = opts.now ?? new Date();
  const settings = await loadSettings(db, opts.orgId);
  if (settings.mode !== 'approval') return { ok: false, status: 409, error: 'The scheduler is off. Switch it to approval mode first.' };
  const blockers = launchBlockers({
    postalAddress: settings.postalAddress || process.env.COMPANY_POSTAL_ADDRESS, ctaUrl: settings.analysisRequestUrl, bookingUrl: settings.bookingUrl,
    smsOptInFormLive: settings.smsOptInFormLive, stopHandlingTested: settings.stopHandlingTested, attorneyReviewedSmsFlow: settings.attorneyReviewed,
  });
  if (blockers.length > 0) return { ok: false, status: 422, error: 'Sending is blocked until the launch checklist is complete.', blockers: blockers.map((b) => b.label) };

  const { data: msg } = await scoped(db.from('campaign_messages').select('*').eq('id', opts.id), opts.orgId).maybeSingle();
  if (!msg) return { ok: false, status: 404, error: 'Message not found.' };
  const m = msg as Row;
  if (m.status !== 'pending_approval' || m.decided_at) return { ok: false, status: 409, error: 'This message was already handled.' };
  const step = CAMPAIGN_STEPS_BY_ID[String(m.step_id)];
  if (!step || !LAUNCH_TEMPLATES_BY_ID[step.templateId]) return { ok: false, status: 422, error: 'Unknown campaign step.' };

  const { data: enr } = await db.from('campaign_enrollments').select('id, lead_id, sequence, started_at, path, organization_id, status').eq('id', String(m.enrollment_id)).maybeSingle();
  const enrollment = enr as (EnrollmentRow & { status: string }) | null;
  if (!enrollment || enrollment.status !== 'active') return await closeOut(db, m, 'skipped', ['The sequence is no longer active.'], opts.by, now);

  const snap = (await loadSnapshots(db, [enrollment], now, settings.audiencePolicy)).get(enrollment.id);
  if (!snap) return await closeOut(db, m, 'skipped', ['The lead no longer exists.'], opts.by, now);
  const stop = stopEventFor(enrollment.sequence, snap.lead);
  if (stop) { await stopEnrollment(db, enrollment.id, stop, now); return { ok: false, status: 409, error: `Not sent: the lead is no longer eligible (${stop.replace(/_/g, ' ')}).` }; }
  if (step.channel === 'email' && snap.lead.emailOptedOut) return await closeOut(db, m, 'skipped', ['The lead unsubscribed.'], opts.by, now);

  const capCheck = await capRemaining(db, settings, step.channel, opts.orgId, now);
  if (capCheck.remaining <= 0) return { ok: false, status: 429, error: `The ${step.channel === 'email' ? 'email' : 'text'} limit of ${capCheck.cap} per 24 hours is reached. Raise it in the settings when you are ready to send more.` };
  if (step.channel === 'email' && !snap.lead.email) return await closeOut(db, m, 'skipped', ['No email address is allowed for this lead under the current audience policy.'], opts.by, now);

  // Claim the message so two people cannot send it at once.
  const { data: claimed } = await db.from('campaign_messages').update({ decided_by: opts.by, decided_at: now.toISOString() }).eq('id', opts.id).eq('status', 'pending_approval').is('decided_at', null).select('id');
  if (!claimed || claimed.length === 0) return { ok: false, status: 409, error: 'This message was already handled.' };

  const subject = String(m.subject ?? '');
  const body = String(m.body ?? '');
  try {
    if (step.channel === 'email') {
      const to = snap.lead.email!;
      // No working unsubscribe link, no email: an opt-out that does not work is not allowed in a commercial message.
      const { data: tokenRow } = await db.from('email_unsubscribe_tokens').insert({ lead_id: enrollment.lead_id }).select('token').single();
      if (!tokenRow?.token) throw new Error('Could not create an unsubscribe link, so the email was not sent.');
      const unsubscribeUrl = `${BRAND.appUrl}/api/cadence/unsubscribe?token=${(tokenRow as Row).token}`;
      const previewText = typeof m.preview_text === 'string' ? m.preview_text : undefined;
      const { html, text } = buildCampaignEmail(body, unsubscribeUrl, previewText);
      const brand = outreachBrandFor(String(snap.row.price_type ?? ''));
      const sent = await getResendClient().emails.send({
        from: getResendFrom(brand.name), to: [to], subject, html, text, headers: { 'List-Unsubscribe': `<${unsubscribeUrl}>` },
        tags: [{ name: 'campaign', value: String(m.campaign_name).slice(0, 256) }, { name: 'lead_id', value: enrollment.lead_id }],
      });
      if (sent.error) throw new Error(sent.error.message);
      await db.from('outreach_history').insert({
        lead_id: enrollment.lead_id, channel: 'email', subject, body_preview: body.slice(0, 200), full_body: body, status: 'sent', recipient_email: to, resend_message_id: sent.data?.id ?? null,
        sent_at: now.toISOString(), template_id: step.templateId, metadata: { kind: 'launch_campaign', campaign_name: m.campaign_name, step_id: step.id, variant: m.variant, message_id: m.id },
      });
      return await closeOut(db, m, 'sent', [], opts.by, now, sent.data?.id ?? null);
    }

    // Texts go through the existing send route, so its opt-out, do-not-contact, duplicate, landline and quiet-hours rules all apply unchanged.
    const decision = smsDecision({
      consent: snap.lead.smsConsent, status: snap.lead.doNotContact ? 'do_not_contact' : 'active', optedOut: snap.lead.smsOptedOut, replied: snap.lead.replied, inSendWindow: snap.lead.inSendWindow,
      smsSentLast30Days: snap.lead.smsSentLast30Days, lastSmsAt: snap.lead.lastSmsAt, lastEmailEngagementAt: snap.lead.lastEmailEngagementAt,
    }, smsKindFor(step, snap.lead.analysisRequested), now);
    if (!decision.send) return await release(db, m, decision.reasons, decision.retryable);
    const res = await fetch(new URL('/api/sms/send', opts.req.url), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie: opts.req.headers.get('cookie') ?? '', authorization: opts.req.headers.get('authorization') ?? '' },
      body: JSON.stringify({ leadId: enrollment.lead_id, to: snap.lead.phone, message: body, templateId: step.templateId, bulkBatch: true }),
    });
    const json = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string; messageSid?: string };
    if (!res.ok || json.success === false) throw new Error(json.error || `The text could not be sent (${res.status}).`);
    return await closeOut(db, m, 'sent', [], opts.by, now, json.messageSid ?? null);
  } catch (e) {
    return await closeOut(db, m, 'failed', [e instanceof Error ? e.message : 'Send failed'], opts.by, now);
  }
}

async function closeOut(db: Db, m: Row, status: 'sent' | 'failed' | 'skipped', reasons: string[], by: string, now: Date, providerId: string | null = null): Promise<ApproveResult> {
  await db.from('campaign_messages').update({ status, reasons, decided_by: by, decided_at: now.toISOString(), sent_at: status === 'sent' ? now.toISOString() : null, provider_message_id: providerId }).eq('id', String(m.id));
  if (status === 'sent') return { ok: true, messageId: String(m.id) };
  return { ok: false, status: status === 'failed' ? 502 : 409, error: reasons[0] ?? 'Not sent.' };
}

/** A message that cannot go right now but may later: put it back in the queue (unclaimed) with the reason shown. */
async function release(db: Db, m: Row, reasons: string[], retryable: boolean): Promise<ApproveResult> {
  await db.from('campaign_messages').update({ decided_by: null, decided_at: null, reasons, ...(retryable ? {} : { status: 'blocked' }) }).eq('id', String(m.id));
  return { ok: false, status: 409, error: `Not sent: ${reasons.join(' ')}` };
}

export async function skipMessage(db: Db, opts: { id: string; orgId: string | null; by: string; now?: Date }): Promise<boolean> {
  const { data } = await scoped(db.from('campaign_messages').update({ status: 'skipped', reasons: ['Skipped by a person.'], decided_by: opts.by, decided_at: (opts.now ?? new Date()).toISOString() }).eq('id', opts.id).eq('status', 'pending_approval'), opts.orgId).select('id');
  return !!data && data.length > 0;
}

// ─── Caps, batches, test sends and the readiness snapshot ────────────────────

/** How many more of a channel may go out in the rolling 24 hours. */
export async function capRemaining(db: Db, settings: CampaignSettings, channel: 'email' | 'sms', orgId: string | null, now = new Date()): Promise<{ cap: number; sent: number; remaining: number }> {
  const cap = channel === 'email' ? settings.dailyEmailCap : settings.dailySmsCap;
  const since = new Date(now.getTime() - DAY).toISOString();
  const { count } = await scoped(db.from('campaign_messages').select('id', { count: 'exact', head: true }).eq('channel', channel).eq('status', 'sent').gte('sent_at', since), orgId);
  const sent = count ?? 0;
  return { cap, sent, remaining: Math.max(0, cap - sent) };
}

export interface BatchResult { attempted: number; sent: number; failed: number; skipped: number; stoppedBecause: string | null }

/**
 * Approves the next queued messages one after another, for a campaign too big to approve one by one. Every message still passes every check
 * (checklist, caps, the lead's current status), and the batch stops at the first thing that blocks everything: the checklist, the scheduler being
 * off, or a daily cap. Emails are paced to stay within the email provider's rate limit.
 */
export async function approveBatch(db: Db, opts: { orgId: string | null; by: string; req: NextRequest; limit: number; channel?: 'email' | 'sms'; now?: Date; paceMs?: number }): Promise<BatchResult> {
  const out: BatchResult = { attempted: 0, sent: 0, failed: 0, skipped: 0, stoppedBecause: null };
  let q = scoped(db.from('campaign_messages').select('id, channel').eq('status', 'pending_approval'), opts.orgId);
  if (opts.channel) q = q.eq('channel', opts.channel);
  const { data } = await q.order('due_at').limit(Math.max(1, Math.min(opts.limit, 100)));
  const pace = opts.paceMs ?? 500;
  for (const row of (data ?? []) as Row[]) {
    const r = await approveMessage(db, { id: String(row.id), orgId: opts.orgId, by: opts.by, req: opts.req, now: opts.now });
    out.attempted++;
    if (r.ok) { out.sent++; if (row.channel === 'email' && pace > 0) await new Promise((res) => setTimeout(res, pace)); continue; }
    if (r.status === 422 || r.status === 429 || (r.status === 409 && /scheduler is off/i.test(r.error))) { out.stoppedBecause = r.error; break; }
    if (r.status >= 500) out.failed++; else out.skipped++;
  }
  return out;
}

const SAMPLE_INPUTS = {
  eligibility: 'eligible', conditionNote: '', conditionalShort: false, value: 820_000, months: 4, occupancy: 62, adr: 285, expenseRatio: 44, setup: 0,
  ready: true, needsFastSale: false, investorBuyer: false, trailingNet12m: null,
} as const;

/**
 * Sends one campaign email, filled with an invented sample property, to the signed-in admin only, so the real sender, the subject, the footer and the
 * unsubscribe link can be checked in a real inbox before a big send. Never touches a lead and is not counted against the daily cap.
 */
export async function sendTestEmail(db: Db, opts: { orgId: string | null; to: string; stepId: string; variant: Variant }): Promise<{ ok: true; messageId: string | null; subject: string } | { ok: false; errors: string[] }> {
  const settings = await loadSettings(db, opts.orgId);
  const step = CAMPAIGN_STEPS_BY_ID[opts.stepId];
  if (!step || step.channel !== 'email') return { ok: false, errors: ['Choose an email step.'] };
  const sample = markReviewed(buildFromInputs({ ...SAMPLE_INPUTS }), { reviewer: 'test@avyropro.ai' });
  const out = renderLaunchStep(step, opts.variant, { contactName: 'Dana', address: '12 Alpine Way, Breckenridge, CO (sample)', senderName: settings.senderName || 'Your name', brand: OUTREACH_BRANDS.homes, record: sample }, linksFor(settings, step.sequence));
  if (!out.ok) return { ok: false, errors: out.errors };
  const subject = `[TEST] ${out.subject ?? ''}`;
  const { html, text } = buildCampaignEmail(`This is a test with an invented sample property. Nothing was sent to a lead.\n\n${out.body}`, `${BRAND.appUrl}/api/cadence/unsubscribe?token=test-message`, out.previewText);
  try {
    const sent = await getResendClient().emails.send({ from: getResendFrom(OUTREACH_BRANDS.homes.name), to: [opts.to], subject, html, text, tags: [{ name: 'campaign', value: `TEST-${out.campaignName}`.slice(0, 256) }] });
    if (sent.error) return { ok: false, errors: [sent.error.message] };
    return { ok: true, messageId: sent.data?.id ?? null, subject };
  } catch (e) { return { ok: false, errors: [e instanceof Error ? e.message : 'The test email could not be sent.'] }; }
}

export interface Preflight {
  env: { resendKey: boolean; sender: boolean; webhook: boolean; cron: boolean; twilio: boolean; siteUrl: string };
  audience: Record<string, number> | null;
  sent24h: { email: number; sms: number };
  caps: { email: number; sms: number };
}

/** Everything the readiness panel shows besides the checklist: configuration present (never its values), audience size and what has gone out. */
export async function preflight(db: Db, settings: CampaignSettings, orgId: string | null): Promise<Preflight> {
  const { data } = await db.rpc('campaign_audience_counts', { p_policy: settings.audiencePolicy });
  const [email, sms] = await Promise.all([capRemaining(db, settings, 'email', orgId), capRemaining(db, settings, 'sms', orgId)]);
  const e = process.env;
  return {
    env: {
      resendKey: !!e.RESEND_API_KEY, sender: !!(e.RESEND_FROM_EMAIL_HOMES || e.RESEND_FROM_EMAIL), webhook: !!e.RESEND_WEBHOOK_SECRET, cron: !!e.CRON_SECRET,
      twilio: !!(e.TWILIO_ACCOUNT_SID && e.TWILIO_AUTH_TOKEN && (e.TWILIO_FROM_NUMBER || e.TWILIO_MESSAGING_SERVICE_SID)), siteUrl: BRAND.appUrl,
    },
    audience: (data as Record<string, number> | null) ?? null,
    sent24h: { email: email.sent, sms: sms.sent },
    caps: { email: email.cap, sms: sms.cap },
  };
}

export type { SequenceId };
