import { isSendable, usesDualAnalysis, type DualAnalysisRecord } from './leadDualAnalysis';
import type { DualPath } from './pathRecommendation';
import { LAUNCH_TEMPLATES_BY_ID } from './launchTemplates';
import { renderDualTemplate, type DualChannel, type RenderContext, type RenderResult } from './templates';

/**
 * The NAVEO Homes launch campaign (English only): three sequences, their timing and stop rules, the A/B/C subject-line variants, naming and UTM
 * tracking, CRM fields and tags, the SMS gating rules, the opt-in wording and the launch checklist. Message copy is in launchTemplates.ts.
 * Nothing here sends anything: it decides what is due and renders it, and refuses to produce a message that would break a rule.
 */

export type SequenceId = 'seq1' | 'seq2' | 'seq3';
export type Variant = 'A' | 'B' | 'C';
export type StopEvent = 'replied' | 'call_booked' | 'analysis_requested' | 'analysis_sent' | 'opted_out' | 'do_not_contact' | 'converted';

/** A step that is gated by something other than elapsed time. */
export type SmsTrigger = 'unopened_48h' | 'quiet_5d_after_first_sms' | 'analysis_complete' | 'no_click_48h' | 'action_needed' | 'agent_no_reply_5d';

export interface VariantCopy {
  subject?: string;
  /** Text messages only. An email body carries its own sign-off and footer, so email variants change the subject line alone. */
  body?: string;
}

export interface CampaignStep {
  id: string;
  sequence: SequenceId;
  templateId: string;
  channel: DualChannel;
  /** Minutes after the sequence start (or, for sequence 2, after the analysis was confirmed). */
  delayMinutes: number;
  /** Used in the campaign name: NAVEO-{nameKey}-{variant}. */
  nameKey: string;
  /** The utm_campaign value. */
  utmCampaign: string;
  variants: Partial<Record<Variant, VariantCopy>>;
  smsTrigger?: SmsTrigger;
  /** Sequence 2 day-2 emails: sent only when the confirmed path matches. */
  pathBranch?: DualPath;
  enabledAtLaunch: boolean;
  /** Test order at launch: 1 is first. */
  testPriority?: number;
  note?: string;
}

export interface CampaignSequence {
  id: SequenceId;
  name: string;
  goal: string;
  audience: 'owner' | 'agent';
  /** What starts it. */
  entry: string;
  stopEvents: StopEvent[];
}

const DAY = 1440;

export const SEQUENCES: Record<SequenceId, CampaignSequence> = {
  seq1: {
    id: 'seq1', name: 'Initial dual-path outreach', audience: 'owner',
    goal: 'Introduce dual-path analysis and drive to a free dual analysis.',
    entry: 'A lead is created or marked Ready for Outreach.',
    stopEvents: ['replied', 'call_booked', 'analysis_requested', 'analysis_sent', 'opted_out', 'do_not_contact', 'converted'],
  },
  seq2: {
    id: 'seq2', name: 'Analysis delivery and path nurture', audience: 'owner',
    goal: 'Deliver the confirmed dual analysis and nurture by the recommended path.',
    entry: 'A person has confirmed the dual analysis (dual_path_recommendation and analysis_completed_date are set). Leaves sequence 1.',
    stopEvents: ['replied', 'call_booked', 'opted_out', 'do_not_contact', 'converted'],
  },
  seq3: {
    id: 'seq3', name: 'Partner / agent referral', audience: 'agent',
    goal: 'Engage Colorado agents and teams about referring clients who want clearer options.',
    entry: 'An agent or partner is added to the referral list.',
    stopEvents: ['replied', 'call_booked', 'opted_out', 'do_not_contact', 'converted'],
  },
};

const sms = (sequence: SequenceId, id: string, templateId: string, delayMinutes: number, nameKey: string, utmCampaign: string, trigger: SmsTrigger, variants: CampaignStep['variants'], extra: Partial<CampaignStep> = {}): CampaignStep =>
  ({ id, sequence, templateId, channel: 'sms', delayMinutes, nameKey, utmCampaign, smsTrigger: trigger, variants, enabledAtLaunch: true, ...extra });

const mail = (sequence: SequenceId, id: string, templateId: string, delayMinutes: number, nameKey: string, utmCampaign: string, variants: CampaignStep['variants'], extra: Partial<CampaignStep> = {}): CampaignStep =>
  ({ id, sequence, templateId, channel: 'email', delayMinutes, nameKey, utmCampaign, variants, enabledAtLaunch: true, ...extra });

export const CAMPAIGN_STEPS: CampaignStep[] = [
  // ── Sequence 1 ─────────────────────────────────────────────────────────────
  mail('seq1', 's1-email-1', 'launch-s1-email-1', 0, 'Seq1-Initial-Email1', 'initial', {
    A: { subject: 'Your property’s dual path: sale + temporary rental' },
    B: { subject: 'See both options before you decide' },
    C: { subject: 'Sale value + temporary rental potential in one analysis' },
  }, { testPriority: 1 }),
  sms('seq1', 's1-sms-1', 'launch-s1-sms-1', 2 * DAY, 'Seq1-Initial-SMS1', 'initial', 'unopened_48h', {
    A: {},
    B: { body: 'Hi {{contactName}}, {{brand}} here. See your property’s sale value and temporary rental potential side by side. Free dual analysis for {{address}}: {{ctaUrl}} Reply STOP to opt out' },
    C: { body: 'Quick note from {{brand}}: dual-path analysis shows Sell only vs Sell + Earn before you decide. Interested? {{ctaUrl}} Reply STOP to opt out' },
  }, { testPriority: 3, note: 'Only for leads with documented SMS consent who have not opened email 1 after 48 hours.' }),
  mail('seq1', 's1-email-2', 'launch-s1-email-2', 3 * DAY, 'Seq1-Initial-Email2', 'initial-followup', {
    A: { subject: 'Quick question about your property' },
    B: { subject: 'Still want the dual analysis?' },
  }),
  sms('seq1', 's1-sms-2', 'launch-s1-sms-2', 7 * DAY, 'Seq1-Initial-SMS2', 'initial-reminder', 'quiet_5d_after_first_sms', { A: {} }, { note: 'One more text only, 5 days after the first, if there is still no engagement.' }),
  mail('seq1', 's1-email-3', 'launch-s1-email-3', 7 * DAY, 'Seq1-Initial-Email3', 'eligibility-first', {
    A: { subject: 'Eligibility first (most agents skip this)' },
    B: { subject: 'Why we check eligibility before the numbers' },
  }),
  mail('seq1', 's1-email-4', 'launch-s1-email-4', 14 * DAY, 'Seq1-Initial-Email4', 'final', {
    A: { subject: 'Last note on dual-path analysis' },
    B: { subject: 'Free dual analysis — final note' },
  }, { note: 'Last step. The sequence ends here.' }),

  // ── Sequence 2 ─────────────────────────────────────────────────────────────
  mail('seq2', 's2-email-1', 'launch-s2-email-1', 0, 'Seq2-AnalysisReady', 'analysis-ready', {
    A: { subject: 'Your dual-path recommendation is ready' },
    B: { subject: '{{path}} is the stronger option for your property' },
    C: { subject: 'Your dual analysis results are in' },
  }, { testPriority: 2 }),
  sms('seq2', 's2-sms-1', 'launch-s2-sms-1', 30, 'Seq2-AnalysisReady-SMS', 'analysis-ready', 'analysis_complete', {
    A: {},
    B: { body: '{{brand}}: dual analysis complete for {{address}}. Recommended path: {{path}}. Details: {{ctaUrl}} Reply STOP to opt out' },
    C: { body: '{{brand}}: sale estimate + temporary rental numbers are ready for {{address}}. Recommended path: {{path}}. {{ctaUrl}} Reply STOP to opt out' },
  }, { note: 'Sent 15 to 60 minutes after the analysis email, so the email arrives first.' }),
  mail('seq2', 's2-email-2-sell-earn', 'launch-s2-email-2-sell-earn', 2 * DAY, 'Seq2-Path-SellEarn-Email2', 'path-sell-earn', {
    A: { subject: 'How Sell + Earn works in practice' },
    B: { subject: 'Temporary rental income while you prepare to sell' },
    C: { subject: 'Sell + Earn: the dual-path recommendation for your property' },
  }, { pathBranch: 'sell_earn', testPriority: 4 }),
  mail('seq2', 's2-email-2-sell-only', 'launch-s2-email-2-sell-only', 2 * DAY, 'Seq2-Path-SellOnly-Email2', 'path-sell-only', {
    A: { subject: 'Why Sell only is the stronger path' },
    B: { subject: 'Sell only: when temporary rental doesn’t add enough' },
    C: { subject: 'Your dual analysis recommends Sell only' },
  }, { pathBranch: 'sell_only' }),
  mail('seq2', 's2-email-2-rent-then-list', 'launch-s2-email-2-rent-then-list', 2 * DAY, 'Seq2-Path-RentWhilePreparing-Email2', 'path-rent-while-preparing', {
    A: { subject: 'Rent while preparing: income before you list' },
    B: { subject: 'How the temporary rental window works' },
    C: { subject: 'Temporary income while you prepare to sell' },
  }, { pathBranch: 'rent_then_list' }),
  mail('seq2', 's2-email-2-investor-exit', 'launch-s2-email-2-investor-exit', 2 * DAY, 'Seq2-Path-InvestorExit-Email2', 'path-investor-exit', {
    A: { subject: 'Investor exit: the numbers behind the recommendation' },
    B: { subject: 'When Investor exit is the stronger path' },
    C: { subject: 'Investor exit recommended for your property' },
  }, { pathBranch: 'investor_exit' }),
  sms('seq2', 's2-sms-2', 'launch-s2-sms-2', 2 * DAY, 'Seq2-PathNudge-SMS', 'path-nudge', 'no_click_48h', { A: {} }, { note: 'One text per analysis, only if the analysis link has not been clicked.' }),
  mail('seq2', 's2-email-3', 'launch-s2-email-3', 5 * DAY, 'Seq2-CommonQuestions-Email3', 'common-questions', {
    A: { subject: 'Common questions on {{path}}' },
    B: { subject: 'Quick answers on your dual-path recommendation' },
  }),
  mail('seq2', 's2-email-4', 'launch-s2-email-4', 10 * DAY, 'Seq2-CheckIn-Email4', 'check-in', {
    A: { subject: 'Still reviewing the numbers?' },
    B: { subject: 'Any questions on the dual analysis?' },
  }, { note: 'Last step. The sequence ends here.' }),

  // ── Sequence 3 ─────────────────────────────────────────────────────────────
  mail('seq3', 's3-email-1', 'launch-s3-email-1', 0, 'Seq3-Agent-Email1', 'agent-intro', {
    A: { subject: 'Dual-path analysis for your clients' },
    B: { subject: 'Referral partnership idea – Colorado mountain markets' },
    C: { subject: 'A clearer way to show clients their options' },
  }, { testPriority: 5 }),
  mail('seq3', 's3-email-2', 'launch-s3-email-2', 5 * DAY, 'Seq3-Agent-Email2', 'agent-sample', {
    A: { subject: 'Sample dual analysis (illustrative example)' },
    B: { subject: 'Here’s what the dual-path output looks like' },
  }),
  mail('seq3', 's3-email-3', 'launch-s3-email-3', 12 * DAY, 'Seq3-Agent-Email3', 'agent-checkin', {
    A: { subject: 'Quick check-in + content idea' },
    B: { subject: 'Dual-path tool + YouTube guest idea' },
  }, { note: 'Last step. The sequence ends here.' }),
  sms('seq3', 's3-sms-1', 'launch-s3-sms-1', 5 * DAY, 'Seq3-Agent-SMS', 'agent-followup', 'agent_no_reply_5d', { A: {} }, { enabledAtLaunch: false, note: 'Off at launch: keep agent outreach email-only unless volume is high.' }),
];

export const CAMPAIGN_STEPS_BY_ID: Record<string, CampaignStep> = Object.fromEntries(CAMPAIGN_STEPS.map(s => [s.id, s]));

/** Every step of one sequence, in definition order. */
export function stepsFor(sequence: SequenceId): CampaignStep[] {
  return CAMPAIGN_STEPS.filter(s => s.sequence === sequence);
}

/**
 * The steps of one sequence that are due now: elapsed time has passed, they were not sent, they are switched on, and (for sequence 2) they
 * match the confirmed path. Returns nothing once a stop event has happened. Gated text steps still need smsTriggerMet and smsDecision.
 */
export function dueSteps(opts: { sequence: SequenceId; startedAt: Date; now: Date; sentStepIds: string[]; stoppedBy?: StopEvent | null; path?: DualPath | null; channel?: DualChannel }): CampaignStep[] {
  if (opts.stoppedBy) return [];
  const elapsed = (opts.now.getTime() - opts.startedAt.getTime()) / 60_000;
  return stepsFor(opts.sequence)
    .filter(s => s.enabledAtLaunch && s.delayMinutes <= elapsed && !opts.sentStepIds.includes(s.id))
    .filter(s => !s.pathBranch || s.pathBranch === opts.path)
    .filter(s => !opts.channel || s.channel === opts.channel)
    .sort((a, b) => a.delayMinutes - b.delayMinutes);
}

// ─── Naming and tracking ─────────────────────────────────────────────────────

export function campaignName(step: CampaignStep, variant: Variant): string {
  return `NAVEO-${step.nameKey}-${variant}`;
}

/** Adds the UTM parameters to a link, keeping any query string and fragment it already has. Returns null for a link that is not a valid URL. */
export function trackedUrl(base: string, step: CampaignStep, variant: Variant): string | null {
  let url: URL;
  try { url = new URL(base); } catch { return null; }
  url.searchParams.set('utm_source', step.channel === 'sms' ? 'sms' : 'email');
  url.searchParams.set('utm_medium', step.sequence);
  url.searchParams.set('utm_campaign', step.utmCampaign);
  url.searchParams.set('utm_content', `variant-${variant.toLowerCase()}`);
  return url.toString();
}

export interface LaunchLinks {
  /** The main link: the analysis request, the analysis itself, or the sample, depending on the step. */
  ctaUrl?: string;
  /** A booking page. */
  secondaryUrl?: string;
  /** The sender's physical address. CAN-SPAM requires it on every email. */
  postalAddress?: string;
}

export type LaunchRender = (Extract<RenderResult, { ok: true }> & { campaignName: string; tags: string[] }) | Extract<RenderResult, { ok: false }>;

/**
 * Renders one step in one variant. Fails, rather than sending something wrong, when the variant does not exist, the step is switched off, an
 * email has no postal address, a link is missing or not a valid URL, or any rule in renderDualTemplate is broken (unreviewed analysis,
 * unfilled field, text without STOP).
 */
export function renderLaunchStep(step: CampaignStep, variant: Variant, ctx: RenderContext, links: LaunchLinks): LaunchRender {
  const template = LAUNCH_TEMPLATES_BY_ID[step.templateId];
  const copy = step.variants[variant];
  const errors: string[] = [];
  if (!template) return { ok: false, errors: [`Unknown template ${step.templateId}.`] };
  if (!copy) return { ok: false, errors: [`Step ${step.id} has no variant ${variant}.`] };
  if (!step.enabledAtLaunch) errors.push(`Step ${step.id} is switched off at launch.`);
  if (step.channel === 'email' && !links.postalAddress?.trim()) errors.push('A physical postal address is required in every email.');

  const extra: Record<string, string> = { ...ctx.extra };
  const usesLink = (name: string) => `${copy.subject ?? template.subject ?? ''}\n${copy.body ?? template.body}`.includes(`{{${name}}}`);
  for (const [name, base] of [['ctaUrl', links.ctaUrl], ['secondaryUrl', links.secondaryUrl]] as const) {
    if (!usesLink(name)) continue;
    if (!base) { errors.push(`This step needs ${name}.`); continue; }
    const tracked = trackedUrl(base, step, variant);
    if (!tracked) errors.push(`${name} is not a valid URL.`);
    else extra[name] = tracked;
  }
  if (links.postalAddress) extra.postalAddress = links.postalAddress.trim();
  if (errors.length > 0) return { ok: false, errors };

  const subject = copy.subject ?? template.subject;
  const body = copy.body ?? template.body;
  const merged = { ...template, subject, body, needsAnalysis: template.needsAnalysis || usesDualAnalysis(`${subject ?? ''}\n${body}`) };
  const out = renderDualTemplate(merged, { ...ctx, extra });
  return out.ok ? { ...out, campaignName: campaignName(step, variant), tags: [`seq-${step.sequence.slice(3)}`, `step-${step.id}`] } : out;
}

// ─── CRM fields and tags ─────────────────────────────────────────────────────

export const CRM_PATH_VALUES = ['Sell Only', 'Sell + Earn', 'Rent While Preparing', 'Investor Exit', 'Pending'] as const;
export const CRM_ELIGIBILITY_VALUES = ['Fully Eligible', 'Restricted', 'Waitlist', 'Needs Review', 'Not Eligible', 'Unknown'] as const;

const CRM_PATH: Record<DualPath, (typeof CRM_PATH_VALUES)[number]> = {
  sell_only: 'Sell Only', sell_earn: 'Sell + Earn', rent_then_list: 'Rent While Preparing', investor_exit: 'Investor Exit',
};

export const CRM_FIELDS = [
  { key: 'dual_path_recommendation', type: 'dropdown', options: CRM_PATH_VALUES },
  { key: 'sale_estimate', type: 'number' },
  { key: 'temporary_rental_net_base', type: 'number' },
  { key: 'eligibility_status', type: 'dropdown', options: CRM_ELIGIBILITY_VALUES },
  { key: 'analysis_completed_date', type: 'date' },
  { key: 'path_confidence', type: 'dropdown', options: ['High', 'Medium', 'Low'] },
  { key: 'preferred_language', type: 'text', options: ['English'] },
] as const;

export interface CrmFields {
  dual_path_recommendation: (typeof CRM_PATH_VALUES)[number];
  sale_estimate: number | null;
  temporary_rental_net_base: number | null;
  eligibility_status: (typeof CRM_ELIGIBILITY_VALUES)[number];
  analysis_completed_date: string | null;
  path_confidence: 'High' | 'Medium' | 'Low' | null;
  preferred_language: 'English';
}

/**
 * The CRM fields for a lead. Everything stays Pending / empty until a person has confirmed the analysis, which is also what starts sequence 2.
 * Waitlist is not derived from the engine (it has no waitlist signal); set it by hand where a market has one.
 */
export function crmFieldsFor(record: DualAnalysisRecord | null | undefined): CrmFields {
  if (!isSendable(record)) {
    return { dual_path_recommendation: 'Pending', sale_estimate: null, temporary_rental_net_base: null, eligibility_status: 'Unknown', analysis_completed_date: null, path_confidence: null, preferred_language: 'English' };
  }
  const e = record.rental.eligibility;
  return {
    dual_path_recommendation: CRM_PATH[record.review.finalPath!],
    sale_estimate: Math.round(record.sale.valueMid),
    temporary_rental_net_base: record.rental.netIncome === null ? null : Math.round(record.rental.netIncome),
    eligibility_status: e === 'eligible' ? 'Fully Eligible' : e === 'conditional' ? 'Restricted' : 'Not Eligible',
    analysis_completed_date: record.review.reviewedAt ?? null,
    path_confidence: record.recommendation.confidence === 'high' ? 'High' : record.recommendation.confidence === 'medium' ? 'Medium' : 'Low',
    preferred_language: 'English',
  };
}

export const PATH_TAGS: Record<DualPath, string> = {
  sell_only: 'path-sell-only', sell_earn: 'path-sell-earn', rent_then_list: 'path-rent-while-preparing', investor_exit: 'path-investor-exit',
};

/** Tags for the lists and automation triggers. Sequence tags are added as a lead enters each sequence. */
export function crmTagsFor(record: DualAnalysisRecord | null | undefined, opts: { smsConsented?: boolean; agentPartner?: boolean; sequencesStarted?: SequenceId[] } = {}): string[] {
  const tags: string[] = [];
  if (isSendable(record)) {
    tags.push(PATH_TAGS[record.review.finalPath!], 'seq2-analysis-delivered');
    const e = record.rental.eligibility;
    tags.push(e === 'eligible' ? 'eligibility-fully-eligible' : e === 'conditional' ? 'eligibility-restricted' : 'eligibility-not-eligible');
  }
  if (opts.sequencesStarted?.includes('seq1')) tags.push('seq1-initial-outreach');
  if (opts.agentPartner) tags.push('agent-partner');
  if (opts.smsConsented) tags.push('sms-consented');
  return tags;
}

/** Lead statuses that suppress every sequence. */
export const SUPPRESSED_STATUSES = ['unsubscribed', 'do_not_contact', 'converted'] as const;
export type LeadStatus = 'active' | (typeof SUPPRESSED_STATUSES)[number];

// ─── SMS rules ───────────────────────────────────────────────────────────────

export const SMS_RULES = {
  /** Marketing texts per lead per rolling 30 days, across every campaign. */
  maxPer30Days: 4,
  /** No second text inside this window. */
  minHoursBetweenTexts: 24,
  /** No marketing text this soon after the lead opened or clicked an email. */
  emailEngagementQuietHours: 24,
  /** Local hours. The TCPA limit is 8am to 9pm; the program uses the stricter 9am to 8pm, which inSendWindow in estimateOutreachSms.ts enforces. */
  sendWindow: { startHour: 9, endHour: 20 },
} as const;

export interface SmsConsentRecord {
  granted: boolean;
  /** When consent was given. */
  at?: string | null;
  /** The form URL or method (for example "phone call"). */
  source?: string | null;
  /** The exact disclosure language the person saw or heard. */
  disclosure?: string | null;
}

export interface SmsLeadState {
  consent: SmsConsentRecord | null;
  status: LeadStatus;
  optedOut: boolean;
  /** The lead replied to any text or email. */
  replied: boolean;
  /** The caller's result from inSendWindow(state) for the lead's local time. */
  inSendWindow: boolean;
  smsSentLast30Days: number;
  lastSmsAt: Date | null;
  lastEmailEngagementAt: Date | null;
}

export interface SmsDecision {
  send: boolean;
  reasons: string[];
  /** True when every reason will clear by itself (quiet hours, a recent text, the 30-day limit, a recent email open), so the step should wait rather than be dropped. */
  retryable: boolean;
}

/**
 * Whether a text may go to this lead now. Consent must be recorded with its time, source and exact wording. A text tied to an analysis the
 * owner asked for ("transactional") is exempt from the 30-day cap and the email-engagement hold, never from consent, quiet hours, opt-outs or suppression.
 */
export function smsDecision(s: SmsLeadState, kind: 'marketing' | 'transactional', now: Date): SmsDecision {
  const permanent: string[] = [];
  const transient: string[] = [];
  const c = s.consent;
  if (!c || !c.granted) permanent.push('No SMS consent on record.');
  else if (!c.at || !c.source?.trim() || !c.disclosure?.trim()) permanent.push('SMS consent is missing its date, source or the exact disclosure shown.');
  if (s.optedOut) permanent.push('The lead opted out of texts.');
  if (s.status !== 'active') permanent.push(`Lead status is ${s.status.replace(/_/g, ' ')}.`);
  if (s.replied) permanent.push('The lead has replied, so automated messages stop.');
  if (!s.inSendWindow) transient.push('Outside the 9am to 8pm window in the lead’s time zone.');
  if (s.lastSmsAt && now.getTime() - s.lastSmsAt.getTime() < SMS_RULES.minHoursBetweenTexts * 3_600_000) transient.push('A text was sent in the last 24 hours.');
  if (kind === 'marketing') {
    if (s.smsSentLast30Days >= SMS_RULES.maxPer30Days) transient.push(`The ${SMS_RULES.maxPer30Days}-texts-per-30-days limit is reached.`);
    if (s.lastEmailEngagementAt && now.getTime() - s.lastEmailEngagementAt.getTime() < SMS_RULES.emailEngagementQuietHours * 3_600_000) transient.push('The lead opened or clicked an email in the last 24 hours.');
  }
  const reasons = [...permanent, ...transient];
  return { send: reasons.length === 0, reasons, retryable: permanent.length === 0 };
}

export interface SmsTriggerState {
  now: Date;
  sequenceStartedAt?: Date | null;
  /** The lead opened or clicked any email in the sequence. */
  emailEngaged?: boolean;
  firstSmsAt?: Date | null;
  smsReplied?: boolean;
  analysisCompletedAt?: Date | null;
  analysisEmailSentAt?: Date | null;
  analysisLinkClicked?: boolean;
  leadScore?: number | null;
  actionNeeded?: boolean;
  lastContactAt?: Date | null;
  agentEmailSentAt?: Date | null;
  agentReplied?: boolean;
}

const hoursSince = (from: Date | null | undefined, now: Date) => (from ? (now.getTime() - from.getTime()) / 3_600_000 : null);

/** Whether the condition that gates a text step is met. Consent, quiet hours and caps are checked separately by smsDecision. */
export function smsTriggerMet(trigger: SmsTrigger, s: SmsTriggerState): boolean {
  switch (trigger) {
    case 'unopened_48h': return (hoursSince(s.sequenceStartedAt, s.now) ?? -1) >= 48 && !s.emailEngaged;
    case 'quiet_5d_after_first_sms': return (hoursSince(s.firstSmsAt, s.now) ?? -1) >= 120 && !s.emailEngaged && !s.smsReplied;
    case 'analysis_complete': return (hoursSince(s.analysisCompletedAt, s.now) ?? -1) >= 0.25;
    case 'no_click_48h': return (hoursSince(s.analysisEmailSentAt, s.now) ?? -1) >= 48 && !s.analysisLinkClicked;
    case 'action_needed': {
      const quiet = s.lastContactAt ? (hoursSince(s.lastContactAt, s.now) ?? 0) >= 7 * 24 : true;
      return ((s.leadScore ?? 0) >= 75 || !!s.actionNeeded) && quiet;
    }
    case 'agent_no_reply_5d': return (hoursSince(s.agentEmailSentAt, s.now) ?? -1) >= 120 && !s.agentReplied;
  }
}

/** Text step kinds: the analysis-ready text is only transactional when the owner asked for the analysis. */
export function smsKindFor(step: CampaignStep, analysisRequested: boolean): 'marketing' | 'transactional' {
  return step.id === 's2-sms-1' && analysisRequested ? 'transactional' : 'marketing';
}

// ─── Opt-in wording ──────────────────────────────────────────────────────────

/** Consent wording for web forms and the phone script. Show it unchecked, next to the submit button, apart from email consent. A lawyer should review it. */
export function smsOptInText(brandName: string) {
  return {
    checkbox: `Yes, I agree to receive text messages from ${brandName} about dual-path analysis, property insights, and related updates. Message frequency varies. Message and data rates may apply. Reply STOP to unsubscribe. Consent is not a condition of purchase. View our Privacy Policy and Terms.`,
    short: `I agree to receive SMS from ${brandName}. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out. Consent not required to purchase.`,
    phoneScript: `Do you agree to receive text messages from ${brandName} regarding your dual-path analysis and related updates? Message frequency varies, message and data rates may apply, and you can reply STOP at any time to unsubscribe. This is not required to work with us.`,
    stopConfirmation: `You have been unsubscribed from ${brandName} texts. No further messages will be sent.`,
  };
}

// ─── Launch readiness ────────────────────────────────────────────────────────

export interface LaunchReadinessInput {
  postalAddress?: string | null;
  ctaUrl?: string | null;
  bookingUrl?: string | null;
  smsOptInFormLive?: boolean;
  stopHandlingTested?: boolean;
  attorneyReviewedSmsFlow?: boolean;
  utmLinksChecked?: boolean;
}

export interface ReadinessItem { id: string; label: string; done: boolean; blocking: boolean }

/** The launch checklist. Items the code can check are checked here; the rest are confirmed by a person through the input flags. */
export function launchReadiness(input: LaunchReadinessInput): ReadinessItem[] {
  const url = (v: string | null | undefined) => { try { return !!v && !!new URL(v); } catch { return false; } };
  return [
    { id: 'postal-address', label: 'Physical postal address set for the email footer (COMPANY_POSTAL_ADDRESS)', done: !!input.postalAddress?.trim(), blocking: true },
    { id: 'cta-url', label: 'Analysis request / view link is a valid URL', done: url(input.ctaUrl), blocking: true },
    { id: 'booking-url', label: 'Booking link is a valid URL', done: url(input.bookingUrl), blocking: true },
    { id: 'utm-links', label: 'UTM-tagged links opened and checked in analytics', done: !!input.utmLinksChecked, blocking: false },
    { id: 'sms-opt-in', label: 'SMS opt-in checkbox live, unchecked by default, separate from email consent', done: !!input.smsOptInFormLive, blocking: true },
    { id: 'stop-handling', label: 'STOP, UNSUBSCRIBE, CANCEL, END and QUIT tested end to end', done: !!input.stopHandlingTested, blocking: true },
    { id: 'attorney-review', label: 'Opt-in wording and SMS flow reviewed by an attorney or compliance advisor', done: !!input.attorneyReviewedSmsFlow, blocking: true },
  ];
}

export function launchBlockers(input: LaunchReadinessInput): ReadinessItem[] {
  return launchReadiness(input).filter(i => i.blocking && !i.done);
}

/** Statements in the copy that should be backed by real numbers or softened before a large send. */
export const CLAIMS_TO_CONFIRM = [
  { template: 'launch-s1-email-3', claim: 'Checking eligibility "changes the recommendation more often than people expect" in regulated markets.', fix: 'Replace "more often than people expect" with the share of screened leads whose path changed once eligibility was checked.' },
  { template: 'launch-s1-email-3', claim: 'Subject A: "most agents skip this".', fix: 'A comparative claim about other agents. Variant B avoids it.' },
  { template: 'launch-s1-email-2', claim: '"Most owners are surprised by how different the numbers look."', fix: 'Soften to "Many owners" unless you have survey or feedback data.' },
] as const;
