import type { TemplateSeed } from './emailTemplateSeeds';
import { COLLAB_SIGNOFF } from './collabTemplateSeeds';

/**
 * NAVEO Homes outreach to individual Summit County / Breckenridge agents known for short-term-rental expertise, one per agent, for a first
 * referral or preferred-partner conversation. They open a conversation only: no fee is offered, and no owner is introduced to an agent until the
 * agent's license is verified and a partner agreement is in place. {{contactName}} is not used because each template is written for one person.
 */
const base = { portfolio: 'MASTER', tag: 'outreach', category: 'agent_partner_outreach' } as const;

export const AGENT_PARTNER_TEMPLATES: TemplateSeed[] = [
  {
    ...base, name: 'Agent Partner — Brady Stout',
    subject: 'Dual-path analysis partnership – NAVEO Homes (Summit County STR focus)',
    body: `Hi Brady,

I'm the founder of NAVEO Homes. We provide dual-path analysis for property owners (independent sale estimate + temporary rental modeling with eligibility checked first), with a strong focus on Colorado mountain markets.

I've seen your work on Summit County STR regulations and investment properties, and it aligns well with the clients we support. Many of them need clear guidance on licensing, eligibility, and temporary rental viability.

Would you be open to a short call to discuss a potential referral or preferred-partner relationship? I'm happy to share more about our process.

Best regards,
${COLLAB_SIGNOFF}`,
  },
  {
    ...base, name: 'Agent Partner — Peter Deininger',
    subject: 'Partnership discussion – dual-path platform (Breckenridge STR)',
    body: `Hi Pete,

I'm building NAVEO Homes around dual-path analysis for owners evaluating sale value alongside temporary rental potential. Our core focus is Colorado mountain properties, especially Breckenridge and Summit County.

Your long-standing local expertise with STR investments and zoning looks like a strong match for the clients we work with. We'd like to explore a referral relationship so we can connect the right people with you.

Would you have 15 minutes for a call this week or next?

Thank you,
${COLLAB_SIGNOFF}`,
  },
  {
    ...base, name: 'Agent Partner — Anne Skinner',
    subject: 'Referral partnership inquiry – NAVEO Homes (Summit County)',
    body: `Hi Anne,

I'm the founder of NAVEO Homes. We deliver dual-path analysis (sale + temporary rental potential with eligibility-first checks) focused on Colorado mountain markets.

Your detailed work on Summit County and Breckenridge STR regulations stands out. We frequently have clients who need precise local guidance on licensing and eligibility alongside transaction support.

Would you be open to a brief conversation about a potential referral partnership?

Best regards,
${COLLAB_SIGNOFF}`,
  },
  {
    ...base, name: 'Agent Partner — Karen Seitz',
    subject: 'Dual-path collaboration – NAVEO Homes (Summit County STR)',
    body: `Hi Karen,

I'm the founder of NAVEO Homes. We help property owners evaluate both sale value and temporary rental potential through dual-path analysis, with a primary focus on Colorado mountain properties.

Given your experience owning and operating STRs in Summit County, plus your strong local production, I thought there could be a good fit for referrals.

Would you be interested in a short call to discuss how we might work together?

Thank you,
${COLLAB_SIGNOFF}`,
  },
];
