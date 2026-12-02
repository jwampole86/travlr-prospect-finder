import type { TemplateSeed } from './emailTemplateSeeds';

/**
 * NAVEO Homes outreach to Colorado agents, teams and managers (YouTube guest sessions and referral partnerships).
 * {{contactName}} and {{senderName}} are filled in when sent. Anything in [square brackets] is for the sender to write per recipient
 * (a specific video or topic, contact details) and must be replaced before the email goes out.
 */
export const COLLAB_SIGNOFF = `{{senderName}}
CEO & Founder, OUEDRAOGO HOLDINGS / NAVEO Homes
[Phone] | [Email] | [Website]`;

export const COLLAB_TEMPLATES: TemplateSeed[] = [
  {
    name: 'Collab — Guest Session Request (YouTube)',
    portfolio: 'MASTER', tag: 'outreach', category: 'collab_outreach',
    subject: 'Guest session idea: dual-path analysis & Summit County rules (NAVEO Homes)',
    body: `Hi {{contactName}},

I've been following your work on [specific video / topic, e.g. Summit County STR rules or mountain investment content] and appreciate how clearly you explain the regulatory realities that most agents gloss over.

I'm building the NAVEO Homes YouTube channel in a similar educational style to specialized STR teams, focused on dual-path analysis (sale value plus temporary/flexible rental modeling with eligibility checks) for Colorado mountain and regulated markets. I'd love to explore a short guest session or co-hosted deep dive on [specific topic, e.g. basin caps and waitlists / practical dual-path underwriting].

The goal is practical investor education rather than a pure sales pitch. Would you be open to a quick 15-minute call to see if it makes sense?

Thanks,
${COLLAB_SIGNOFF}`,
  },
  {
    name: 'Collab — Referral Partnership Introduction',
    portfolio: 'MASTER', tag: 'outreach', category: 'collab_outreach',
    subject: 'Potential referral partnership: dual-path buyers in Summit County / Colorado',
    body: `Hi {{contactName}},

I'm the founder of NAVEO Homes. We work with buyers and sellers who want transparent dual-path analysis, combining a sale valuation with temporary rental revenue modeling and clear eligibility checks before any offer.

Given your deep experience with [Summit County STR rules / investment properties / mountain buyers], I believe there's a natural fit for referrals on deals where the dual-path angle adds clarity for the client.

Would you be open to a short conversation about how we might collaborate on the right opportunities? Happy to share a one-pager on our approach.

Best regards,
${COLLAB_SIGNOFF}`,
  },
  {
    name: 'Collab — Joint Tip Video Follow-Up',
    portfolio: 'MASTER', tag: 'follow up', category: 'collab_follow_up',
    subject: 'Quick idea for a joint tip video on [topic]',
    body: `Hi {{contactName}},

Following up on my earlier note. I recorded a short clip on [e.g. the difference between pure STR and temporary rental eligibility in Summit County] and thought it could pair well with your existing content on regulations.

If you're open to it, I'd be happy to feature you or co-create a 60-90 second version that drives to a longer Session. No pressure either way, just wanted to float the idea.

Thanks,
{{senderName}}`,
  },
];
