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

/** The methodology in brief, for early emails. It follows pathRecommendation.ts and leadDualAnalysis.ts, so change it only when those rules change. */
const METHOD = `How the numbers are built:
  - Eligibility comes first: Eligible, Conditional (with a written condition) or Not eligible. If a home is not eligible, no rental number is shown.
  - Sale and rental are calculated separately. Sale: estimated value range, less typical selling costs. Rental: occupancy x nights x average daily rate, less operating costs and any one-time setup cost, over the actual sale window.
  - A rental window under 60 days gets an automatic 5-point occupancy haircut.
  - Every rental is re-run four ways: lower bookings and rates (occupancy -10 pts, rate -10%), higher costs (+8 pts of revenue), a sale window one month shorter, and an upside case.
  - One of four paths is suggested (Sell only, Sell + Earn, Rent while preparing to list, Investor exit) with the reason and a confidence level. A person confirms it before anything is sent to an owner.`;

const ESTIMATES = 'These are illustrative estimates, not offers, appraisals or guarantees.';

/** The analysis block for a partner's own sample property. Only filled from a person-confirmed analysis. */
const PARTNER_SUMMARY = `SALE
  Estimated value range: {{saleRange}}
  Estimated net after typical selling costs: {{saleNet}}

TEMPORARY RENTAL ({{rentalWindow}} window)
  Eligibility: {{eligibility}}
  Estimated net temporary income: {{rentalNet}}
  If bookings and rates come in lower: {{conservativeNet}}

Suggested path: {{path}}
{{pathRationale}}

Assumptions: {{assumptions}}`;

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

  // ── Sequence 4: partner outreach (agents, owner-brokers, managers, brokers and teams) ─────────────────────────
  email({
    id: 'launch-s4-email-1', name: 'Launch S4 E1: Dual-path introduction for agents and managers', step: 'initial', needsAnalysis: false, audience: 'agent',
    subject: 'Sell vs. rent for your owners, eligibility first',
    body: `Hi {{contactName}},

When one of your owners starts talking about selling, what happens to the rental income while the home is listed?

{{brand}} answers that for each property: a sale estimate and a temporary rental estimate, calculated separately and shown side by side, with one suggested path and the reason for it. Eligibility is checked first, which matters in regulated mountain markets like Summit County.

${METHOD}

${ESTIMATES}

I'd like to run one of your properties as a free sample. 15 minutes: {{secondaryUrl}}
Full methodology: {{methodologyUrl}}`,
  }),
  email({
    id: 'launch-s4-email-2', name: 'Launch S4 E2: What the numbers mean', step: 'follow_up_1', needsAnalysis: false, audience: 'agent',
    subject: 'What the numbers mean (and what they don\u2019t)',
    body: `Hi {{contactName}},

A short follow-up so you can judge the analysis for yourself:

  - Sale net is what an owner might keep after typical selling costs. It is an estimate, not a price or an appraisal.
  - Rental net is projected temporary income during the sale window, after operating costs and setup. It is not a guarantee of bookings.
  - The lower-bookings case shows what is left if occupancy and rates come in below plan. If it is still positive, the rental holds up under pressure.
  - The suggested path is a starting point for a conversation with the owner, with a confidence level that tells you how much review it needs.

You confirm every recommendation, and can change any assumption, before anything goes to an owner. A different path can be chosen, with a recorded reason.

Methodology: {{methodologyUrl}}
Want a sample on one of your properties? {{ctaUrl}}`,
  }),
  email({
    id: 'launch-s4-email-3', name: 'Launch S4 E3: One property, both paths (sample offer)', step: 'follow_up_2', needsAnalysis: false, audience: 'agent',
    subject: 'Free sample: one property, both paths',
    body: `Hi {{contactName}},

Here is a simple way to see it on your own book. Name up to three properties you manage or list. For each one I'll send:

  - a sale estimate and a temporary rental estimate, eligibility first
  - the four stress cases on the rental
  - the suggested path with its reason

I review and confirm each one before it reaches you, then walk you through the results in 20 minutes. We do not contact any owner on your behalf.

Request the sample: {{ctaUrl}}
Or book the walkthrough: {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s4-email-4', name: 'Launch S4 E4: Design-partner pilot', step: 'final_check_in', needsAnalysis: false, audience: 'agent',
    subject: 'Design-partner spots for Colorado mountain teams',
    body: `Hi {{contactName}},

I'm working with a small number of Colorado mountain teams on a short pilot at a discounted rate. In return I ask for honest feedback every two weeks and, only with your approval, permission to write up the results as a case study.

If one management agreement or one listing is influenced by an analysis, that can cover many months of the plan. I'd rather you test that on your own owners than take my word for it.

If that sounds useful, reply "pilot" or pick a time: {{secondaryUrl}}
If the timing is wrong, no problem.`,
  }),
  email({
    id: 'launch-s4-email-5', name: 'Launch S4 E5: Nurture - three questions for the next owner conversation', step: 'nurture', needsAnalysis: false, audience: 'agent',
    subject: 'Three questions to ask before the next owner conversation',
    body: `Hi {{contactName}},

Not a pitch, just something you can use. When an owner asks whether to sell or keep renting, three questions sort most of the conversation:

  1. Is short-term rental actually allowed for this home, and is anything conditional (association, license, approval)?
  2. What would the rental net over the real sale window, not a full year?
  3. What happens to that number if bookings and rates come in lower?

The dual-path analysis answers those three and shows the suggested path next to them. If you'd like to see it on a property of yours, the free sample is still open: {{ctaUrl}}`,
  }),
  email({
    id: 'launch-s4-email-6', name: 'Launch S4 E6: Nurture - light check-in', step: 'nurture', needsAnalysis: false, audience: 'agent',
    subject: 'Still relevant for your owners?',
    body: `Hi {{contactName}},

A light check-in. If sell-versus-rent questions are coming up with your owners this season, I can run a free sample on one property and walk you through it.

If not, reply "later" and I'll check in down the road. Methodology is here whenever you want it: {{methodologyUrl}}

Book 15 minutes: {{secondaryUrl}}`,
  }),
  sms({
    id: 'launch-s4-sms-welcome', name: 'Launch S4 SMS: Opt-in welcome (consent required)', step: 'initial', needsAnalysis: false, audience: 'agent',
    body: `{{brand}}: you're signed up for texts about dual-path analysis. Msg frequency varies. Msg & data rates may apply. Reply HELP for help. ${STOP}`,
  }),
  sms({
    id: 'launch-s4-sms-reminder', name: 'Launch S4 SMS: Meeting reminder (consent required)', step: 'meeting_confirmation', needsAnalysis: false, audience: 'agent',
    body: `Hi {{contactName}}, {{senderName}} from {{brand}}: reminder about our call tomorrow. Need to change it? Just reply. ${STOP}`,
  }),

  // ── Sequence 5: partner sample delivery and path follow-up ─────────────────────────────────────────────────
  email({
    id: 'launch-s5-email-1', name: 'Launch S5 E1: Sample analysis delivered', step: 'analysis_delivery', needsAnalysis: true, audience: 'agent',
    subject: 'Your sample dual-path analysis is ready',
    body: `Hi {{contactName}},

Here is the sample analysis for {{address}}. I reviewed and confirmed it before sending.

${PARTNER_SUMMARY}

Change any assumption and the suggested path updates, so please test it against what you know about the owner. ${ESTIMATES}

Walk through it together: {{secondaryUrl}}
How the numbers are built: {{methodologyUrl}}`,
  }),
  email({
    id: 'launch-s5-email-2-sell-earn', name: 'Launch S5 E2: Sell + Earn for partners', step: 'nurture', needsAnalysis: true, audience: 'agent', path: 'sell_earn',
    subject: 'Using a Sell + Earn result with your owner',
    body: `Hi {{contactName}},

The sample for {{address}} came back Sell + Earn: temporary rental income while the home is prepared for sale.

For this property the rental is estimated at {{rentalNet}} net over a {{rentalWindow}} window, against an estimated sale net of {{saleNet}}, and {{conservativeNet}} if bookings and rates come in lower.

With an owner, the useful framing is the calendar: where showings and bookings can share the window, and who hands the property over and when. Eligibility here is: {{eligibility}}.

Talk it through: {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s5-email-2-rent-then-list', name: 'Launch S5 E2: Rent while preparing for partners', step: 'nurture', needsAnalysis: true, audience: 'agent', path: 'rent_then_list',
    subject: 'Using a Rent-while-preparing result with your owner',
    body: `Hi {{contactName}},

The sample for {{address}} came back Rent while preparing to list: the owner is not ready to list yet, or the timeline is long, and a booking window exists before showings begin.

The rental is estimated at {{rentalNet}} net over a {{rentalWindow}} window, and {{conservativeNet}} in the lower-bookings case. The sale estimate stays alongside it at {{saleNet}} net, so the owner can see what waiting costs or earns.

Eligibility here is: {{eligibility}}.

Talk it through: {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s5-email-2-sell-only', name: 'Launch S5 E2: Sell only for partners', step: 'nurture', needsAnalysis: true, audience: 'agent', path: 'sell_only',
    subject: 'When the answer is Sell only',
    body: `Hi {{contactName}},

The sample for {{address}} came back Sell only. The reason: {{pathRationale}}

That is a useful result too. It tells the owner, with the rental eligibility and numbers shown, that a clean sale is the stronger move, and the estimated sale net is {{saleNet}}. Eligibility here is: {{eligibility}}.

Talk it through: {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s5-email-2-investor-exit', name: 'Launch S5 E2: Investor exit for partners', step: 'nurture', needsAnalysis: true, audience: 'agent', path: 'investor_exit',
    subject: 'Using an Investor exit result with your owner',
    body: `Hi {{contactName}},

The sample for {{address}} came back Investor exit. The reason: {{pathRationale}}

This path assumes full performance data can be shared with a buyer. The sale estimate is {{saleNet}} net, and the rental view shows {{rentalNet}} over a {{rentalWindow}} window. Eligibility here is: {{eligibility}}.

Talk it through: {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s5-email-3', name: 'Launch S5 E3: Sample follow-up', step: 'follow_up_1', needsAnalysis: false, audience: 'agent',
    subject: 'Did the sample match what you expected?',
    body: `Hi {{contactName}},

Following up on the sample analysis. The most useful feedback is where it differs from your own read of the property: eligibility, the sale window or the rental assumptions.

If you'd like to run a few more owners, or talk about a short design-partner pilot, pick a time: {{secondaryUrl}}

How the numbers are built: {{methodologyUrl}}`,
  }),

  // ── Sequence 6: STR insurance advisors and brokers ─────────────────────────────────────────────────────────
  email({
    id: 'launch-s6-email-1', name: 'Launch S6 E1: Insurance advisor introduction', step: 'initial', needsAnalysis: false, audience: 'agent',
    subject: 'A complement to your short-term rental book',
    body: `Hi {{contactName}},

I'm reaching out because you work with short-term rental owners in Colorado mountain markets.

{{brand}} helps owners who are weighing a sale compare two things side by side: what a sale could net and what a temporary rental could earn, with eligibility checked first. Some of those owners will end up on a rental path and will need the right coverage.

I'd like to learn how you work with owners at that decision point and whether a partnership makes sense. We do not sell insurance or give coverage advice, and nothing about an owner would be shared with anyone until terms are agreed and have been reviewed.

15 minutes? {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s6-email-2', name: 'Launch S6 E2: What the owner has seen', step: 'follow_up_1', needsAnalysis: false, audience: 'agent',
    subject: 'What an owner sees in a dual-path analysis',
    body: `Hi {{contactName}},

So you know exactly what an owner would have in hand, here is how the analysis works:

${METHOD}

${ESTIMATES}

Where coverage questions come up is usually the rental path and the short rental window while a home is on the market. That is a conversation for you and the owner. We stay out of it.

Methodology: {{methodologyUrl}}
Happy to talk through it: {{secondaryUrl}}`,
  }),
  email({
    id: 'launch-s6-email-3', name: 'Launch S6 E3: Insurance advisor close', step: 'final_check_in', needsAnalysis: false, audience: 'agent',
    subject: 'Complementary, not competing',
    body: `Hi {{contactName}},

One last note. The aim is to be complementary: owners get a clearer view of sell versus rent, and rental owners get pointed to specialists like you. Any partnership would start with a conversation and written terms, reviewed by both sides.

If it's useful, pick a time: {{secondaryUrl}}. If not, no problem, and thank you for your time.`,
  }),
  email({
    id: 'launch-s6-email-4', name: 'Launch S6 E4: Insurance advisor nurture', step: 'nurture', needsAnalysis: false, audience: 'agent',
    subject: 'Checking in on Colorado mountain owners',
    body: `Hi {{contactName}},

A light check-in. If you'd like to see the analysis on an example property before deciding anything, I can send one that is clearly labeled as illustrative.

Methodology: {{methodologyUrl}}
Or a short call: {{secondaryUrl}}`,
  }),

  // ── Sequence 7: hosts and individual STR operators ─────────────────────────────────────────────────────────
  email({
    id: 'launch-s7-email-1', name: 'Launch S7 E1: Host introduction', step: 'initial', needsAnalysis: false, audience: 'owner',
    subject: 'Keep hosting {{address}} or sell? See both',
    body: `Hi {{contactName}},

If you host {{address}}, you already know what the rental earns. The harder question is what a sale would net and what hosting adds while you sell.

We show both side by side, with eligibility checked first.

${METHOD}

${ESTIMATES}

Would you like a free analysis for {{address}}?

Get my dual analysis: {{ctaUrl}}`,
  }),
  email({
    id: 'launch-s7-email-2', name: 'Launch S7 E2: Stress tests for hosts', step: 'follow_up_1', needsAnalysis: false, audience: 'owner',
    subject: 'What a slow season does to the number',
    body: `Hi {{contactName}},

A rental estimate that only works in the best case is not much help. So for {{address}} we would show the rental four more ways: lower bookings and rates, higher operating costs, a sale window one month shorter, and an upside case. A window under 60 days also takes an automatic occupancy haircut.

If the rental only works in the best case, the analysis says so and leans toward Sell only.

Get my dual analysis: {{ctaUrl}}
How it's calculated: {{methodologyUrl}}`,
  }),
  email({
    id: 'launch-s7-email-3', name: 'Launch S7 E3: Eligibility first for hosts', step: 'follow_up_2', needsAnalysis: false, audience: 'owner',
    subject: 'Is {{address}} allowed to rent, and on what condition?',
    body: `Hi {{contactName}},

Before any rental number, we check eligibility: Eligible, Conditional or Not eligible. A Conditional result comes with a written condition, such as an approval or license, and can't be confirmed without it.

That check often changes what is worth modeling in a regulated market. Want me to run it on {{address}}?

Run my dual analysis: {{ctaUrl}}`,
  }),
  email({
    id: 'launch-s7-email-4', name: 'Launch S7 E4: Final note for hosts', step: 'final_check_in', needsAnalysis: false, audience: 'owner',
    subject: 'Last note on {{address}}',
    body: `Hi {{contactName}},

I'll keep this short. If you'd still like the sale estimate and rental numbers for {{address}} side by side, I can send a free dual analysis. A person on our team confirms it before it is sent.

If the timing isn't right, reply "later" and I'll follow up down the road.

Get my dual analysis: {{ctaUrl}}`,
  }),
  sms({
    id: 'launch-s7-sms-welcome', name: 'Launch S7 SMS: Opt-in welcome (consent required)', step: 'initial', needsAnalysis: false, audience: 'owner',
    body: `{{brand}}: you're signed up for texts about your dual-path analysis. Msg frequency varies. Msg & data rates may apply. Reply HELP for help. ${STOP}`,
  }),
  sms({
    id: 'launch-s7-sms-1', name: 'Launch S7 SMS 1: Host follow-up (consent required)', step: 'follow_up_1', needsAnalysis: false, audience: 'owner',
    body: `Hi {{contactName}}, {{brand}} here. Want sale and rental numbers for {{address}} side by side, eligibility first? Reply YES. ${STOP}`,
  }),
];

export const LAUNCH_TEMPLATES_BY_ID: Record<string, DualTemplate> = Object.fromEntries(LAUNCH_TEMPLATES.map(t => [t.id, t]));
