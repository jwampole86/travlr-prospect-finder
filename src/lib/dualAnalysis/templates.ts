import type { OutreachBrand } from '@/lib/brands';
import { applyOutreachBrand } from '@/lib/brands';
import { BRAND } from '@/config/brand';
import {
  COMPLIANCE_FOOTER,
  METHODOLOGY_PATH,
  fillDualFields,
  isSendable,
  type DualAnalysisRecord,
} from './leadDualAnalysis';
import type { DualPath } from './pathRecommendation';

/**
 * Launch campaign templates for the dual-analysis outreach (sale net vs. temporary rental net). Wording follows the NAVEO positioning in
 * forSaleOutreach.ts: a sale is handled by a licensed partner brokerage, and nothing here promises a price, timeline or income.
 *
 * Merge fields: {{contactName}} {{address}} {{senderName}} {{brand}} {{localBlurb}} {{methodologyUrl}} {{complianceFooter}}, the dual-analysis
 * fields in leadDualAnalysis.ts, and {{meetingTime}} for confirmations. renderDualTemplate refuses to produce text with any field left unfilled.
 */

export type DualChannel = 'email' | 'sms';
export type DualStep =
  | 'initial' | 'analysis_delivery' | 'follow_up_1' | 'follow_up_2' | 'final_check_in'
  | 'nurture' | 'opt_out_confirmation' | 'meeting_confirmation';

export interface DualTemplate {
  id: string;
  /** Number in the launch template list. */
  number: number;
  name: string;
  channel: DualChannel;
  step: DualStep;
  /** The template quotes dual-analysis numbers, so it is only sent once a person has confirmed the analysis. */
  needsAnalysis: boolean;
  /** Who receives it. Agent and partner templates are about the relationship, not one property, so they need no address. Default: owner. */
  audience?: 'owner' | 'agent';
  /** For path nurture templates: the confirmed path that selects it. */
  path?: DualPath;
  /** Days after the initial outreach, for the no-response sequence. */
  offsetDays?: number;
  subject?: string;
  /** Optional inbox preview/preheader text for email templates. */
  previewText?: string;
  body: string;
}

const SIGNOFF = '{{senderName}}\n{{brand}}';
const FOOTER = '{{complianceFooter}}';
const STOP = 'Reply STOP to opt out';

const email = (t: Omit<DualTemplate, 'channel' | 'body'> & { body: string }): DualTemplate => ({ ...t, channel: 'email', body: `${t.body}\n\n${SIGNOFF}\n\n${FOOTER}` });
const sms = (t: Omit<DualTemplate, 'channel'>): DualTemplate => ({ ...t, channel: 'sms' });

const COMPARISON = `SALE
  Estimated value range: {{saleRange}}
  Typical selling costs: {{sellingCosts}}
  Estimated net proceeds: {{saleNet}}

TEMPORARY RENTAL ({{rentalWindow}} window)
  Eligibility: {{eligibility}}
  Projected gross revenue: {{rentalGross}}
  Estimated operating costs: {{rentalCosts}}
  Estimated net temporary income: {{rentalNet}}
  If bookings and rates come in lower (occupancy -10 pts, rate -10%): {{conservativeNet}}

KEY ASSUMPTIONS
  {{assumptions}}`;

export const DUAL_TEMPLATES: DualTemplate[] = [
  // ── Tier 1: core acquisition sequence ──────────────────────────────────────
  email({
    id: 'dual-initial-email', number: 1, name: 'Dual — Initial Outreach (Email)', step: 'initial', needsAnalysis: false, offsetDays: 0,
    subject: 'Two ways to look at {{address}}',
    body: `Hi {{contactName}},

I'm reaching out about {{address}}.

We run two separate estimates on a property: what a sale could net after typical selling costs, and what a temporary rental could earn while the home is being prepared or listed, where local rules allow it. Neither assumes the other, so you can see both side by side before deciding anything.

If you'd like to see both for {{address}}, just reply YES and I'll send them over. No commitment.`,
  }),
  sms({
    id: 'dual-initial-sms', number: 1, name: 'Dual — Initial Outreach (Text)', step: 'initial', needsAnalysis: false, offsetDays: 0,
    body: `Hi {{contactName}}, {{senderName}} with {{brand}}. We can show you two separate estimates for {{address}}: what a sale could net, and what a temporary rental could earn where allowed. Want to see both? Reply YES. ${STOP}`,
  }),
  email({
    id: 'dual-analysis-email', number: 2, name: 'Dual — Analysis Delivery (Email)', step: 'analysis_delivery', needsAnalysis: true,
    subject: 'Your sale and temporary rental analysis for {{address}}',
    body: `Hi {{contactName}},

Here are the two estimates for {{address}}, calculated separately so you can compare them side by side.

${COMPARISON}

Suggested path: {{path}}
{{pathRationale}}

A member of our team has reviewed this before sending. These are starting points for a conversation, and I'm happy to walk through any assumption or change it if you know something we don't. Reply with a good time to talk, or ask me anything here.

Methodology: {{methodologyUrl}}`,
  }),
  sms({
    id: 'dual-analysis-sms', number: 2, name: 'Dual — Analysis Delivery (Text)', step: 'analysis_delivery', needsAnalysis: true,
    body: `Hi {{contactName}}, {{senderName}} with {{brand}}. I just emailed your sale and temporary rental analysis for {{address}}. Illustrative estimates, not offers. ${STOP}`,
  }),
  email({
    id: 'dual-follow-up-1-email', number: 3, name: 'Dual — No-Response Follow-Up 1 (Email)', step: 'follow_up_1', needsAnalysis: false, offsetDays: 3,
    subject: 'Following up on {{address}}',
    body: `Hi {{contactName}},

A quick follow-up on {{address}}. {{localBlurb}}.

I'd still be glad to send you the two estimates, a sale and a temporary rental, with the assumptions behind each one. Reply YES and I'll send them, or tell me if now isn't the right time.`,
  }),
  sms({
    id: 'dual-follow-up-1-sms', number: 3, name: 'Dual — No-Response Follow-Up 1 (Text)', step: 'follow_up_1', needsAnalysis: false, offsetDays: 3,
    body: `Hi {{contactName}}, following up from {{brand}} about {{address}}. Happy to send both estimates (sale and temporary rental). Reply YES to get them. ${STOP}`,
  }),
  email({
    id: 'dual-follow-up-2-email', number: 4, name: 'Dual — No-Response Follow-Up 2 (Email)', step: 'follow_up_2', needsAnalysis: false, offsetDays: 7,
    subject: 'How the comparison looks, with an example',
    body: `Hi {{contactName}},

So you know what you'd receive for {{address}}, here is how the comparison looks for a made-up 3-bedroom home. Illustrative example only.

  Estimated value $820,000, typical selling costs -$49,200, estimated net proceeds $770,800.
  Temporary rental over a 4-month sale window: $21,204 projected gross, -$9,341 operating costs, $11,863 estimated net.
  Suggested path: Sell + Earn.

Not every property looks like that. If short-term rentals aren't allowed (an HOA rule, for example), the answer is simply Sell only, and the estimate says so.

How we calculate it: {{methodologyUrl}}

If you'd like the real numbers for {{address}}, reply YES.`,
  }),
  email({
    id: 'dual-final-email', number: 5, name: 'Dual — Final Check-In (Email)', step: 'final_check_in', needsAnalysis: false, offsetDays: 13,
    subject: 'Last note about {{address}}',
    body: `Hi {{contactName}},

This is my last note about {{address}}. If you'd ever like to see a sale estimate next to a temporary rental estimate, reply to this email and I'll put them together. If not, no problem, and I won't keep writing.`,
  }),
  sms({
    id: 'dual-final-sms', number: 5, name: 'Dual — Final Check-In (Text)', step: 'final_check_in', needsAnalysis: false, offsetDays: 13,
    body: `Hi {{contactName}}, last message from {{brand}} about {{address}}. If you'd like a sale estimate next to a temporary rental estimate, just reply YES. ${STOP}`,
  }),

  // ── Tier 2: path-specific nurture (selected by the confirmed path) ─────────
  email({
    id: 'dual-nurture-sell-earn', number: 6, name: 'Dual — Sell + Earn Nurture', step: 'nurture', needsAnalysis: true, path: 'sell_earn',
    subject: 'Selling {{address}} while it earns',
    body: `Hi {{contactName}},

Following the analysis for {{address}}, the suggested path is {{path}}: the sale and a temporary rental run side by side.

How it works:
  - Timeline: the rental runs only for the expected {{rentalWindow}} sale window, with a handover date set up front.
  - Showings: the booking calendar is built around showings, and guest stays are blocked when you or your agent need the home.
  - What it could earn: an estimated {{rentalNet}} net during that window, after operating costs. Estimated sale net proceeds: {{saleNet}}.

The sale itself is handled by a licensed partner brokerage. Want me to set up a short call to go through the calendar and handover?`,
  }),
  email({
    id: 'dual-nurture-sell-only', number: 7, name: 'Dual — Sell Only Nurture', step: 'nurture', needsAnalysis: true, path: 'sell_only',
    subject: 'Next steps for selling {{address}}',
    body: `Hi {{contactName}},

For {{address}}, the suggested path is {{path}}. {{pathRationale}}

What happens next:
  - We introduce you to a licensed partner brokerage in your area. They represent you, and there is no obligation to list.
  - They review the estimate with you and set the plan and timeline. We don't promise a price or a date.
  - Estimated net proceeds after typical selling costs: {{saleNet}}, based on a value range of {{saleRange}}.

Would you like me to arrange the introduction?`,
  }),
  email({
    id: 'dual-nurture-stays', number: 8, name: 'Dual — Stays / Management Nurture', step: 'nurture', needsAnalysis: true, path: 'rent_then_list',
    subject: 'Putting {{address}} to work before you list',
    body: `Hi {{contactName}},

For {{address}}, the suggested path is {{path}}: bookings first, listing later, with a clear window before showings begin.

What to expect with NAVEO Stays:
  - Listing: we set up and publish the listing and handle guests, cleaning and turnovers.
  - Pricing: rates are adjusted to demand rather than fixed.
  - Your view: an owner dashboard shows bookings and what you net.
  - Net focus: the estimate is after operating costs, an estimated {{rentalNet}} over a {{rentalWindow}} window, not gross.

Want to talk through the setup and the date you'd like to start listing the home for sale?`,
  }),
  email({
    id: 'dual-nurture-investor-exit', number: 9, name: 'Dual — Investor Exit Nurture', step: 'nurture', needsAnalysis: true, path: 'investor_exit',
    subject: 'Selling {{address}} as an income property',
    body: `Hi {{contactName}},

For {{address}}, the suggested path is {{path}}. Because the property can show income, it may suit buyers who want to keep operating it.

What that involves:
  - Income history: we present the property's income record and the assumptions behind it, not just a sale estimate.
  - Buyers: a licensed partner brokerage markets it to buyers looking for an income-producing property.
  - Disclosure: you share full performance data and assumptions up front, so a buyer isn't surprised later.

Estimated sale value range: {{saleRange}}. Would you like to go through the information a buyer would need?`,
  }),

  // ── Tier 3: supporting ─────────────────────────────────────────────────────
  sms({
    id: 'dual-opt-out-confirmation', number: 11, name: 'Dual — Text Opt-Out Confirmation', step: 'opt_out_confirmation', needsAnalysis: false,
    body: 'You are opted out and will not receive more texts from {{brand}}.',
  }),
  email({
    id: 'dual-meeting-email', number: 12, name: 'Dual — Call / Meeting Confirmation (Email)', step: 'meeting_confirmation', needsAnalysis: false,
    subject: 'Confirmed: {{meetingTime}} about {{address}}',
    body: `Hi {{contactName}},

Confirming our conversation about {{address}} on {{meetingTime}}. I'll bring the estimates and the assumptions behind them, and you're welcome to change any of them.

If the time no longer works, reply here and we'll find another.`,
  }),
  sms({
    id: 'dual-meeting-sms', number: 12, name: 'Dual — Call / Meeting Confirmation (Text)', step: 'meeting_confirmation', needsAnalysis: false,
    body: `Hi {{contactName}}, confirming our call about {{address}} on {{meetingTime}}. Reply here if you need to change it. ${STOP}`,
  }),
];

export const DUAL_TEMPLATES_BY_ID: Record<string, DualTemplate> = Object.fromEntries(DUAL_TEMPLATES.map(t => [t.id, t]));

// ─── Sequence selection ──────────────────────────────────────────────────────

/** Events that stop the no-response sequence: the owner replied, booked a call, opted out, or was sent the analysis. */
export const SEQUENCE_STOP_EVENTS = ['replied', 'call_booked', 'opted_out', 'do_not_contact', 'analysis_sent'] as const;
export type SequenceStopEvent = (typeof SEQUENCE_STOP_EVENTS)[number];

const NURTURE_BY_PATH: Record<DualPath, string> = {
  sell_earn: 'dual-nurture-sell-earn',
  sell_only: 'dual-nurture-sell-only',
  rent_then_list: 'dual-nurture-stays',
  investor_exit: 'dual-nurture-investor-exit',
};

/** The nurture template for a lead's confirmed path. Null until a person has confirmed the analysis. */
export function nurtureTemplateFor(record: DualAnalysisRecord | null | undefined, channel: DualChannel = 'email'): DualTemplate | null {
  if (!isSendable(record) || channel !== 'email') return null;
  return DUAL_TEMPLATES_BY_ID[NURTURE_BY_PATH[record.review.finalPath!]] ?? null;
}

/**
 * The no-response steps that are due now for one channel: those whose offset has passed and that were not sent yet. Returns nothing once
 * a stop event has happened.
 */
export function dueSequenceSteps(opts: { startedAt: Date; now: Date; channel: DualChannel; sentIds: string[]; stoppedBy?: SequenceStopEvent | null }): DualTemplate[] {
  if (opts.stoppedBy) return [];
  const days = (opts.now.getTime() - opts.startedAt.getTime()) / 86_400_000;
  return DUAL_TEMPLATES
    .filter(t => t.channel === opts.channel && t.offsetDays !== undefined && t.offsetDays <= days && !opts.sentIds.includes(t.id))
    .sort((a, b) => a.offsetDays! - b.offsetDays!);
}

// ─── Rendering ───────────────────────────────────────────────────────────────

export interface RenderContext {
  contactName?: string | null;
  address?: string | null;
  senderName?: string | null;
  brand: OutreachBrand;
  localBlurb?: string | null;
  record?: DualAnalysisRecord | null;
  /** For example meetingTime. */
  extra?: Record<string, string>;
}

export type RenderResult =
  | { ok: true; subject?: string; previewText?: string; body: string; warnings: string[] }
  | { ok: false; errors: string[] };

const NEUTRAL_BLURB = "we're actively growing our footprint across the western and eastern US";
const SMS_SEGMENT_WARN = 320;
const STOP_PATTERN = /\bSTOP\b/;

/**
 * Fills a template for one lead. Fails, rather than sending something half filled, when the address or sender is missing, when the template needs
 * an analysis that a person has not confirmed, or when any {{field}} would be left in the text.
 */
export function renderDualTemplate(t: DualTemplate, ctx: RenderContext): RenderResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const address = ctx.address?.trim();
  const senderName = ctx.senderName?.trim();
  const needsAddress = t.audience !== 'agent' || t.needsAnalysis;
  if (needsAddress && !address) errors.push('Property address is required.');
  if (!senderName) errors.push('Sender name is required.');
  if (t.needsAnalysis && !isSendable(ctx.record)) errors.push('The dual analysis has not been reviewed and confirmed by a person.');
  const rentalPath = t.path === 'sell_earn' || t.path === 'rent_then_list';
  if (rentalPath && isSendable(ctx.record) && ctx.record.rental.netIncome === null) errors.push('This template quotes rental income, but the analysis has no rental result.');
  if (errors.length > 0) return { ok: false, errors };

  const contactName = ctx.contactName?.trim() || 'there';
  if (!ctx.contactName?.trim()) warnings.push('No contact name on the lead; used "there".');
  const localBlurb = ctx.localBlurb?.trim() || NEUTRAL_BLURB;
  if (!ctx.localBlurb?.trim()) warnings.push('No local market entry for this lead; used neutral language.');

  const fields: Record<string, string> = {
    contactName, address: address ?? '', senderName: senderName!, localBlurb,
    methodologyUrl: `${BRAND.appUrl}${METHODOLOGY_PATH}`,
    complianceFooter: COMPLIANCE_FOOTER,
    ...ctx.extra,
  };
  const fill = (text: string) => {
    let out = applyOutreachBrand(text, ctx.brand);
    if (isSendable(ctx.record)) out = fillDualFields(out, ctx.record);
    // Single pass so a value that happens to contain "{{...}}" is never expanded again.
    return out.replace(/\{\{\s*(\w+)\s*\}\}/g, (whole, name: string) => (name in fields ? fields[name] : whole));
  };

  const body = fill(t.body);
  const subject = t.subject ? fill(t.subject) : undefined;
  const previewText = t.previewText ? fill(t.previewText) : undefined;
  const left = [...new Set(`${subject ?? ''}\n${previewText ?? ''}\n${body}`.match(/\{\{[^}]*\}\}/g) ?? [])];
  if (left.length > 0) return { ok: false, errors: [`Unfilled fields: ${left.join(', ')}`] };

  if (t.channel === 'sms') {
    if (t.step !== 'opt_out_confirmation' && !STOP_PATTERN.test(body)) return { ok: false, errors: ['Text is missing the STOP opt-out language.'] };
    if (body.length > SMS_SEGMENT_WARN) warnings.push(`Text is ${body.length} characters and will send as more than 2 segments.`);
  }
  return { ok: true, subject, previewText, body, warnings };
}
