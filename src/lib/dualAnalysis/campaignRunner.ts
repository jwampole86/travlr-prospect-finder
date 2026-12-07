import {
  SEQUENCES, dueSteps, smsDecision, smsKindFor, smsTriggerMet, stepsFor,
  type CampaignStep, type LaunchRender, type LeadStatus, type SequenceId, type SmsConsentRecord, type StopEvent, type Variant,
} from './launchCampaign';
import type { DualPath } from './pathRecommendation';

/**
 * What the scheduler decides for one enrollment at one moment. This is pure: it reads a snapshot of the lead and the enrollment and says which
 * messages to queue, which to hold for later and which are blocked, and whether the sequence should stop or is finished. Loading the snapshot,
 * rendering and writing are done by campaignService.ts. Nothing here sends.
 */

export interface RunnerLead {
  id: string;
  email: string | null;
  phone: string | null;
  /** email_opt_in is false: the lead used an unsubscribe link or was opted out. */
  emailOptedOut: boolean;
  smsOptedOut: boolean;
  doNotContact: boolean;
  dealClosed: boolean;
  /** Any reply to a text or email since the enrollment started. */
  replied: boolean;
  /** A person has confirmed the lead's dual analysis (ends sequence 1). */
  analysisConfirmed: boolean;
  smsConsent: SmsConsentRecord | null;
  /** The caller's inSendWindow(state) for the lead's local time. */
  inSendWindow: boolean;
  smsSentLast30Days: number;
  lastSmsAt: Date | null;
  lastEmailEngagementAt: Date | null;
  /** The lead opened or clicked any email in this sequence. */
  emailEngaged: boolean;
  firstSmsAt: Date | null;
  smsReplied: boolean;
  analysisEmailSentAt: Date | null;
  analysisLinkClicked: boolean;
  leadScore: number | null;
  actionNeeded: boolean;
  lastContactAt: Date | null;
  agentEmailSentAt: Date | null;
  agentReplied: boolean;
  /** The owner asked for the analysis, which makes its text transactional. */
  analysisRequested: boolean;
}

export interface RunnerEnrollment {
  id: string;
  sequence: SequenceId;
  startedAt: Date;
  /** The confirmed path, for sequence 2. */
  path: DualPath | null;
}

export type ItemAction = 'queue' | 'wait' | 'blocked';

export interface RunnerItem {
  step: CampaignStep;
  variant: Variant;
  action: ItemAction;
  reasons: string[];
  rendered?: { subject?: string; previewText?: string; body: string; campaignName: string };
}

export interface Evaluation {
  stop: StopEvent | null;
  items: RunnerItem[];
  /** Every email step that applies has been handled, so the sequence is finished. */
  complete: boolean;
}

/** A stable 32-bit hash (FNV-1a), so a lead always gets the same variant of a step. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/** Splits each step's leads evenly across its variants, the same way every time. */
export function assignVariant(leadId: string, step: CampaignStep): Variant {
  const keys = (Object.keys(step.variants) as Variant[]).sort();
  return keys[hash(`${leadId}:${step.id}`) % keys.length];
}

/** The first stop condition that applies, most serious first. */
export function stopEventFor(sequence: SequenceId, lead: RunnerLead): StopEvent | null {
  const events = SEQUENCES[sequence].stopEvents;
  const found: StopEvent | null =
    lead.doNotContact ? 'do_not_contact'
    : lead.emailOptedOut || lead.smsOptedOut ? 'opted_out'
    : lead.dealClosed ? 'converted'
    : lead.replied ? 'replied'
    : sequence === 'seq1' && lead.analysisConfirmed ? 'analysis_sent'
    : null;
  return found && events.includes(found) ? found : null;
}

/** Problems with the campaign's settings rather than with the lead: the message is held until they are fixed, not dropped. */
const SETTINGS_PROBLEM = /postal address|needs ctaUrl|needs secondaryUrl|not a valid URL|switched off/i;

export function evaluateEnrollment(opts: {
  enrollment: RunnerEnrollment; lead: RunnerLead; now: Date; handledStepIds: string[]; render: (step: CampaignStep, variant: Variant) => LaunchRender;
}): Evaluation {
  const { enrollment, lead, now, handledStepIds } = opts;
  const stop = stopEventFor(enrollment.sequence, lead);
  if (stop) return { stop, items: [], complete: false };

  const items: RunnerItem[] = [];
  const due = dueSteps({ sequence: enrollment.sequence, startedAt: enrollment.startedAt, now, sentStepIds: handledStepIds, path: enrollment.path });

  for (const step of due) {
    const variant = assignVariant(lead.id, step);
    const hold = (action: ItemAction, reasons: string[]) => items.push({ step, variant, action, reasons });

    if (step.channel === 'email' && !lead.email?.trim()) { hold('blocked', ['No email address on the lead.']); continue; }
    if (step.channel === 'sms') {
      if (!lead.phone?.trim()) { hold('blocked', ['No phone number on the lead.']); continue; }
      if (step.smsTrigger && !smsTriggerMet(step.smsTrigger, {
        now, sequenceStartedAt: enrollment.startedAt, emailEngaged: lead.emailEngaged, firstSmsAt: lead.firstSmsAt, smsReplied: lead.smsReplied,
        analysisCompletedAt: enrollment.sequence === 'seq2' ? enrollment.startedAt : null, analysisEmailSentAt: lead.analysisEmailSentAt, analysisLinkClicked: lead.analysisLinkClicked,
        leadScore: lead.leadScore, actionNeeded: lead.actionNeeded, lastContactAt: lead.lastContactAt, agentEmailSentAt: lead.agentEmailSentAt, agentReplied: lead.agentReplied,
      })) { hold('wait', ['Waiting for its trigger.']); continue; }
      const status: LeadStatus = lead.doNotContact ? 'do_not_contact' : lead.dealClosed ? 'converted' : lead.emailOptedOut ? 'unsubscribed' : 'active';
      const decision = smsDecision({
        consent: lead.smsConsent, status, optedOut: lead.smsOptedOut, replied: lead.replied, inSendWindow: lead.inSendWindow, smsSentLast30Days: lead.smsSentLast30Days,
        lastSmsAt: lead.lastSmsAt, lastEmailEngagementAt: lead.lastEmailEngagementAt,
      }, smsKindFor(step, lead.analysisRequested), now);
      if (!decision.send) { hold(decision.retryable ? 'wait' : 'blocked', decision.reasons); continue; }
    }

    const out = opts.render(step, variant);
    if (!out.ok) { hold(out.errors.some(e => SETTINGS_PROBLEM.test(e)) ? 'wait' : 'blocked', out.errors); continue; }
    items.push({ step, variant, action: 'queue', reasons: [], rendered: { subject: out.subject, previewText: out.previewText, body: out.body, campaignName: out.campaignName } });
  }

  const settled = new Set([...handledStepIds, ...items.filter(i => i.action !== 'wait').map(i => i.step.id)]);
  const applicableEmails = stepsFor(enrollment.sequence).filter(s => s.channel === 'email' && s.enabledAtLaunch && (!s.pathBranch || s.pathBranch === enrollment.path));
  return { stop: null, items, complete: applicableEmails.length > 0 && applicableEmails.every(s => settled.has(s.id)) };
}
