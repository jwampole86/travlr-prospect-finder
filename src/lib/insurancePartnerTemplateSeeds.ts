import type { TemplateSeed } from './emailTemplateSeeds';
import { COLLAB_SIGNOFF } from './collabTemplateSeeds';

/**
 * NAVEO Homes outreach to short-term-rental insurance advisors (Colorado mountain focus), for referral or preferred-partner conversations.
 * Each insurer has a warmer version and a shorter, more formal one to test. Anything in [square brackets] is for the sender to fill in before
 * sending. These open a conversation only: they do not offer or promise any fee, and no owner is introduced to an insurer until a partner
 * agreement and a compliance review are in place (see insurancePartners.ts in dualAnalysis).
 */
const WARM = (team: string, market: string, ask: string) => `Hi ${team} team,

I'm the founder of NAVEO Homes. We provide dual-path analysis for property owners (an independent sale estimate plus temporary rental modeling, with eligibility checked first), with a strong focus on Colorado mountain markets${market}.

${ask}

Would you be open to a short call to discuss a potential referral relationship? I'm happy to share more about our process and expected volume.

Best regards,
${COLLAB_SIGNOFF}`;

const FORMAL = (team: string, intro: string, ask: string) => `Dear ${team} team,

${intro}

${ask}

Would you be available for a brief call to discuss a potential referral relationship?

Thank you,
${COLLAB_SIGNOFF}`;

const base = { portfolio: 'MASTER', tag: 'outreach', category: 'insurance_partner_outreach' } as const;

export const INSURANCE_PARTNER_TEMPLATES: TemplateSeed[] = [
  {
    ...base, name: 'Insurance Partner — STR Guard (Warm)',
    subject: 'Referral partnership discussion – NAVEO Homes (dual-path / Colorado STR)',
    body: WARM('STR Guard', '', "Many of our clients need proper short-term rental insurance at the same time they're evaluating a temporary rental path. Your specialty focus and Colorado mountain experience look like a strong fit."),
  },
  {
    ...base, name: 'Insurance Partner — Proper Insurance (Warm)',
    subject: 'Referral partnership discussion – dual-path platform (Colorado mountain focus)',
    body: WARM('Proper', ' such as Summit County and Breckenridge', "Many of our clients need dedicated short-term rental insurance at the same time they're evaluating a temporary rental path. Proper's specialty coverage and mountain-town experience look like a strong fit."),
  },
  {
    ...base, name: 'Insurance Partner — Proper Insurance (Formal)',
    subject: 'Referral partnership inquiry – NAVEO Homes',
    body: FORMAL('Proper Insurance', 'I am the founder of NAVEO Homes, a dual-path analysis platform focused on Colorado mountain markets. We help property owners evaluate sale value alongside temporary rental potential, with eligibility checked first.', 'We are seeking a preferred insurance partner for clients who require dedicated short-term rental coverage. Proper\'s specialized policies and experience in markets such as Breckenridge and Vail appear to be a strong fit.'),
  },
  {
    ...base, name: 'Insurance Partner — STR Guard (Formal)',
    subject: 'Referral partnership inquiry – NAVEO Homes',
    body: FORMAL('STR Guard', 'I am the founder of NAVEO Homes, a dual-path analysis platform focused on Colorado mountain markets. We help property owners evaluate sale value alongside temporary rental potential, with eligibility checked first.', "We are seeking an insurance partner for clients with complex or higher-risk mountain properties who want an independent broker. STR Guard's short-term-rental focus and experience with ski-season occupancy and wildfire exposure appear to be a strong fit."),
  },
  {
    ...base, name: 'Insurance Partner — Uncle Sheldon (Warm)',
    subject: 'Referral partnership discussion – NAVEO Homes (dual-path / Colorado STR)',
    body: WARM('Uncle Sheldon', '', "Some of our clients want a consultative, independent broker to compare carriers for their short-term rental coverage while they weigh a temporary rental path. Your Airbnb and short-term-rental focus and Colorado experience look like a good fit."),
  },
  {
    ...base, name: 'Insurance Partner — DeLuca Agency (Warm)',
    subject: 'Referral partnership discussion – NAVEO Homes (dual-path / Colorado STR)',
    body: WARM('DeLuca Agency', '', "Some of our clients prefer a traditional local agency for their Airbnb or Vrbo coverage while they evaluate a temporary rental path. Your Colorado office and experience with short-term-rental insurance look like a good fit."),
  },
  {
    ...base, name: 'Insurance Partner — Steadily (Warm)',
    subject: 'Partnership inquiry – dual-path real estate platform (Colorado + multi-state)',
    body: `Hi Steadily partnerships team,

I'm building NAVEO Homes around dual-path analysis (sale value + temporary rental potential with eligibility-first checks). Our core market is Colorado mountain properties, with potential expansion.

We're looking for an insurance partner that can support clients who need fast, clear STR or landlord coverage as part of the dual-path decision. Steadily's speed and multi-strategy flexibility appear well aligned.

Would you be open to discussing a referral or preferred-partner arrangement? I can share details on our client flow and typical property profile.

Best regards,
${COLLAB_SIGNOFF}`,
  },
  {
    ...base, name: 'Insurance Partner — Steadily (Formal)',
    subject: 'Partnership inquiry – NAVEO Homes',
    body: FORMAL('Steadily partnerships', 'I am the founder of NAVEO Homes. Our platform provides dual-path analysis (sale estimate + temporary rental modeling) with a primary focus on Colorado mountain properties.', "We are exploring insurance partners who can support clients needing efficient STR or landlord coverage as part of their decision process. Steadily's speed and flexibility look well suited to our client base."),
  },
];
