import { describe, expect, it } from 'vitest';
import { AGENT_PARTNER_TEMPLATES } from './agentPartnerTemplateSeeds';
import { ALL_TEMPLATE_SEEDS } from './emailTemplateSeeds';

describe('agent partner outreach templates', () => {
  it('has one template per agent, registered once with the other seeds', () => {
    expect(AGENT_PARTNER_TEMPLATES.map(t => t.name)).toEqual([
      'Agent Partner — Brady Stout', 'Agent Partner — Peter Deininger', 'Agent Partner — Anne Skinner', 'Agent Partner — Karen Seitz',
    ]);
    for (const t of AGENT_PARTNER_TEMPLATES) expect(ALL_TEMPLATE_SEEDS.filter(s => s.name === t.name).length).toBe(1);
  });

  it('greet the right person and open a conversation only', () => {
    const greeting: Record<string, string> = { Brady: 'Hi Brady,', Peter: 'Hi Pete,', Anne: 'Hi Anne,', Karen: 'Hi Karen,' };
    for (const t of AGENT_PARTNER_TEMPLATES) {
      const first = t.name.split('— ')[1].split(' ')[0];
      expect(t.body.startsWith(greeting[first]), t.name).toBe(true);
      expect(`${t.subject}\n${t.body}`, t.name).not.toMatch(/\$\d|commission|guarantee|per (quote|referral)/i);
      expect(t.body).toContain('{{senderName}}');
      expect(t.body).toContain('NAVEO Homes');
    }
  });
});
