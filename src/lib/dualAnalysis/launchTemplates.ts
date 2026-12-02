import type { DualTemplate } from './templates';

/**
 * Message copy for the NAVEO Homes launch campaign (English only). Three sequences: owner outreach, analysis delivery with a path-specific
 * nurture, and agent / partner referral. The order, timing, subject-line variants and tracking live in launchCampaign.ts.
 *
 * Extra merge fields these use, supplied when a step is rendered: {{ctaUrl}} (the main link, UTM-tagged), {{secondaryUrl}} (a second link, for
 * example a booking page) and {{postalAddress}} (the sender's physical address, required in every email). The analysis fields ({{path}},
 * {{saleMid}}, {{rentalNet}}, {{eligibility}} and so on) come from leadDualAnalysis.ts and only fill from a person-confirmed analysis.
 * Owner messages name {{brand}} (NAVEO Homes), never AVYRO.
 */

const SIGNOFF = 'Best,\n{{senderName}}\n{{brand}}';
const FOOTER = '{{complianceFooter}}\n\n{{brand}} | {{postalAddress}}';
const STOP = 'Reply STOP to opt out';

type Seed = Omit<DualTemplate, 'channel' | 'number'> & { number?: number };

const email = (t: Seed): DualTemplate => ({ number: 0, ...t, channel: 'email', body: t.body + '\n\n' + SIGNOFF + '\n\n' + FOOTER });
const sms = (t: Seed): DualTemplate => ({ number: 0, ...t, channel: 'sms' });

/** The sequence-2 summary block. Eligibility uses the engine's own labels (Eligible / Conditional / Not eligible). */
const SUMMARY = `Recommended path: {{path}}
Sale estimate: {{saleMid}} (range {{saleRange}})
Temporary rental net (base case): {{rentalNet}}
Eligibility: {{eligibility}}`;

export const LAUNCH_TEMPLATES: DualTemplate[] = [
  // ── Sequence 1: initial dual-path outreach (owner leads) ───────────────────
  email({
    id: 'launch-s1-email-1', name: 'Launch S1 E1: Initial dual-path outreach', step: 'initial', needsAnalysis: false, audience: 'owner',
    subject: 'Your property’s dual path: sale + temporary rental',
    body: `Hi {{contactName}},

Most owners only look at one option: sell or rent.

With {{brand}} you can see both at the same time:
  - An independent sale estimate
  - Temporary rental income (while preparing to list, or as a flexible hold)
  - A clear eligibility check first

We call this dual-path analysis. It shows whether the stronger move is Sell only, Sell + Earn, Rent while preparing to list, or Investor exit, based on real numbers and local rules.

Would you like a free dual analysis on {{address}}?

Get my dual analysis: {{ctaUrl}}`,
  }),
  email({
    id: 'launch-s1-email-2', name: 'Launch S1 E2: Soft follow-up', step: 'follow_up_1', needsAnalysis: false, audience: 'owner',
    subject: 'Quick question about your property',
    body: `Hi {{contactName}},

Just following up. Most owners are surprised by how different the dual-path numbers look once eligibility is checked first.

Still interested in a free dual analysis for {{address}}?

Get my dual analysis: {{ctaUrl}}`,
  }),
  email({
    id: 'launch-s1-email-3', name: 'Launch S1 E3: Eligibility-first angle', step: 'follow_up_2', needsAnalysis: false, audience: 'owner',
    subject: 'Eligibility first (most agents skip this)',
    body: `Hi {{contactName}},

One thing that sets the dual-path analysis apart: we check eligibility before modeling any temporary rental income.

In regulated markets, especially Summit County, this step changes the recommendation more often than people expect.

Want me to run it on {{address}}?

Run my dual analysis: {{ctaUrl}}`,
  }),
  email({
    id: 'launch-s1-email-4', name: 'Launch S1 E4: Final note', step: 'final_check_in', needsAnalysis: false, audience: 'owner',
    subject: 'Last note on dual-path analysis',
    body: `Hi {{contactName}},

I'll keep this short. If you'd still like to see the sale estimate and temporary rental numbers side by side, I can send a free dual analysis for {{address}}.

If the timing isn't right, no problem. Just reply "later" and I'll follow up down the road.

Get my dual analysis: {{ctaUrl}}`,
  }),
  sms({
    id: 'launch-s1-sms-1', name: 'Launch S1 SMS 1: Initial (consent required)', step: 'initial', needsAnalysis: false, audience: 'owner',
    body: `Hi {{contactName}}, this is {{senderName}} from {{brand}}. We run dual-path analysis (sale value + temporary rental potential) with eligibility checked first. Want a free look at {{address}}? Reply YES. ${STOP}`,
  }),
  sms({
    id: 'launch-s1-sms-2', name: 'Launch S1 SMS 2: Light reminder (consent required)', step: 'follow_up_1', needsAnalysis: false, audience: 'owner',
    body: `Hi {{contactName}}, {{brand}} following up on {{address}}. Happy to send the sale and temporary rental numbers side by side. Reply YES for a free look. ${STOP}`,
  }),

  // ── Sequence 2: analysis delivery and path nurture ─────────────────────────
  email({
    id: 'launch-s2-email-1', name: 'Launch S2 E1: Analysis ready', step: 'analysis_delivery', needsAnalysis: true, audience: 'owner',
    subject: 'Your dual-path recommendation is ready',
    body: `Hi {{contactName}},

Your dual analysis for {{address}} is complete.

${SUMMARY}

Review the full breakdown and the sensitivity scenarios here: {{ctaUrl}}

Our team reviewed this before sending. {{pathRationale}} Questions about the numbers or local rules? Just reply, or book a quick call: {{secondaryUrl}}

How we calculate it: {{methodologyUrl}}`,
  }),
  sms({
    id: 'launch-s2-sms-1', name: 'Launch S2 SMS 1: Analysis ready (consent required)', step: 'analysis_delivery', needsAnalysis: true, audience: 'owner',
    body: `{{brand}}: your dual-path recommendation for {{address}} is ready: {{path}}. View the numbers: {{ctaUrl}} Illustrative estimates, not offers. ${STOP}`,
  }),
  sms({
    id: 'launch-s2-sms-2', name: 'Launch S2 SMS 2: Soft path nudge (consent required)', step: 'follow_up_1', needsAnalysis: true, audience: 'owner',
    body: `Hi {{contactName}}, still deciding on {{address}}? The dual analysis shows {{path}} as the stronger option right now. Happy to walk through the numbers: {{ctaUrl}} ${STOP}`,
  }),
  email({
    id: 'launch-s2-email-2-sell-earn', name: 'Launch S2 E2: Sell + Earn', step: 'nurture', needsAnalysis: true, audience: 'owner', path: 'sell_earn',
    subject: 'How Sell + Earn works in practice',
    body: `Hi {{contactName}},

Your analysis pointed to Sell + Earn: generating temporary rental income while you prepare {{address}} for sale.

This path tends to work well when:
  - Eligibility checks out
  - The temporary rental window is realistic
  - You want income without delaying the eventual sale

For your property, the temporary rental is estimated at {{rentalNet}} net over a {{rentalWindow}} window, against an estimated sale net of {{saleNet}}.

See how Sell + Earn works: {{ctaUrl}}
Or book a walkthrough: {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s2-email-2-sell-only', name: 'Launch S2 E2: Sell only', step: 'nurture', needsAnalysis: true, audience: 'owner', path: 'sell_only',
    subject: 'Why Sell only is the stronger path',
    body: `Hi {{contactName}},

Your dual analysis for {{address}} recommended Sell only.

This usually means one or more of the following:
  - Temporary rental eligibility is limited or restricted
  - The net temporary income doesn't meaningfully improve the outcome
  - A clean sale is the higher-confidence path right now

The analysis still shows the sale estimate ({{saleMid}}) next to the temporary rental numbers so you can see the comparison clearly.

View the full analysis: {{ctaUrl}}
Or book a walkthrough: {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s2-email-2-rent-then-list', name: 'Launch S2 E2: Rent while preparing', step: 'nurture', needsAnalysis: true, audience: 'owner', path: 'rent_then_list',
    subject: 'Rent while preparing: income before you list',
    body: `Hi {{contactName}},

Your analysis pointed to Rent while preparing to list: generating temporary rental income while you get {{address}} ready to list.

This path is typically considered when:
  - Eligibility supports a defined rental window
  - You want income during the preparation period
  - The eventual sale remains the primary goal

It keeps the sale timeline intact. The estimate is {{rentalNet}} net over a {{rentalWindow}} window, and the analysis also shows the lower-bookings case ({{conservativeNet}}).

See how this path works: {{ctaUrl}}
Or book a call: {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s2-email-2-investor-exit', name: 'Launch S2 E2: Investor exit', step: 'nurture', needsAnalysis: true, audience: 'owner', path: 'investor_exit',
    subject: 'Investor exit: the numbers behind the recommendation',
    body: `Hi {{contactName}},

Your dual analysis for {{address}} recommended Investor exit.

This path focuses on the investment outcome rather than a traditional owner-occupier sale. It weighs the sale estimate ({{saleRange}}) against temporary rental potential and eligibility, and it assumes full performance data is disclosed to buyers.

If you're evaluating this as an investment, the full analysis includes the sensitivity scenarios that most affect the result.

View the investor breakdown: {{ctaUrl}}
Or schedule a call: {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s2-email-3', name: 'Launch S2 E3: Common questions', step: 'nurture', needsAnalysis: true, audience: 'owner',
    subject: 'Common questions on {{path}}',
    body: `Hi {{contactName}},

A few questions that usually come up with a {{path}} recommendation:

  - How sensitive are the numbers to occupancy or expenses? (For {{address}}, the lower-bookings case is {{conservativeNet}}.)
  - What do local rules actually allow in this case? (Eligibility on record: {{eligibility}}.)
  - What happens if the timeline changes?

Happy to walk through any of these.

Book a call: {{secondaryUrl}}
Or view the sensitivity details: {{ctaUrl}}`,
  }),
  email({
    id: 'launch-s2-email-4', name: 'Launch S2 E4: Soft check-in', step: 'nurture', needsAnalysis: true, audience: 'owner',
    subject: 'Still reviewing the numbers?',
    body: `Hi {{contactName}},

Just checking in. If you'd like an updated look, or want to talk through the {{path}} recommendation for {{address}}, I'm here.

View the analysis again: {{ctaUrl}}
Or schedule a call: {{secondaryUrl}}`,
  }),

  // ── Sequence 3: partner / agent referral ───────────────────────────────────
  email({
    id: 'launch-s3-email-1', name: 'Launch S3 E1: Agent introduction', step: 'initial', needsAnalysis: false, audience: 'agent',
    subject: 'Dual-path analysis for your clients',
    body: `Hi {{contactName}},

I'm building {{brand}} around dual-path analysis: an independent sale estimate plus temporary rental modeling, with eligibility checked first.

It's especially useful in regulated markets like Summit County, where pure short-term rental assumptions can mislead clients. The output is a clear path recommendation (Sell only, Sell + Earn, and so on) instead of a single number.

Would you be open to a short call about referring clients who want clearer options before they decide? I'm happy to share a one-pager and a sample analysis.

Book 15 minutes: {{secondaryUrl}}
See a sample analysis: {{ctaUrl}}`,
  }),
  email({
    id: 'launch-s3-email-2', name: 'Launch S3 E2: Sample analysis', step: 'follow_up_1', needsAnalysis: false, audience: 'agent',
    subject: 'Sample dual analysis (illustrative example)',
    body: `Hi {{contactName}},

Following up with a sample dual-path analysis so you can see the output. It is an illustrative example, not a real property.

It includes the sale estimate, the temporary rental net (base, conservative and upside), the eligibility status and the recommended path.

If useful, I'm happy to run one on a current listing or buyer lead of yours.

View the sample: {{ctaUrl}}
Or reply to run one.`,
  }),
  email({
    id: 'launch-s3-email-3', name: 'Launch S3 E3: Check-in and content idea', step: 'follow_up_2', needsAnalysis: false, audience: 'agent',
    subject: 'Quick check-in + content idea',
    body: `Hi {{contactName}},

Just checking whether the dual-path approach is relevant for any of your clients right now.

Separately, we're building an educational YouTube channel in the style of specialist STR teams. If you're open to it, I'd be interested in a short guest segment on local rules or dual-path underwriting.

Either way, no pressure. Let me know if a conversation makes sense: {{secondaryUrl}}`,
  }),
  sms({
    id: 'launch-s3-sms-1', name: 'Launch S3 SMS: Agent follow-up (off at launch)', step: 'follow_up_1', needsAnalysis: false, audience: 'agent',
    body: `Hi {{contactName}}, {{senderName}} from {{brand}}, following up on my dual-path partnership note. Open to a quick call? ${STOP}`,
  }),
];

export const LAUNCH_TEMPLATES_BY_ID: Record<string, DualTemplate> = Object.fromEntries(LAUNCH_TEMPLATES.map(t => [t.id, t]));
