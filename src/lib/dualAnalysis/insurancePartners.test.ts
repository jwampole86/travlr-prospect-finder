import { describe, expect, it } from 'vitest';
import { INSURANCE_PARTNER_TEMPLATES } from '@/lib/insurancePartnerTemplateSeeds';
import { ALL_TEMPLATE_SEEDS } from '@/lib/emailTemplateSeeds';
import { INSURANCE_PARTNERS, MITIGATION_CAVEATS, MITIGATION_CREDITS, WILDFIRE_TOOLS, suggestInsurancePartners, wildfireNoteFor } from './insurancePartners';

describe('insurance partner outreach templates', () => {
  it('has a template per insurer and version, all in the insurance category', () => {
    expect(INSURANCE_PARTNER_TEMPLATES.map(t => t.name)).toEqual([
      'Insurance Partner — STR Guard (Warm)', 'Insurance Partner — Proper Insurance (Warm)', 'Insurance Partner — Proper Insurance (Formal)',
      'Insurance Partner — STR Guard (Formal)', 'Insurance Partner — Uncle Sheldon (Warm)', 'Insurance Partner — DeLuca Agency (Warm)',
      'Insurance Partner — Steadily (Warm)', 'Insurance Partner — Steadily (Formal)',
    ]);
    for (const t of INSURANCE_PARTNER_TEMPLATES) expect(t.category).toBe('insurance_partner_outreach');
  });

  it('are registered with the other seeds, once each', () => {
    for (const t of INSURANCE_PARTNER_TEMPLATES) expect(ALL_TEMPLATE_SEEDS.filter(s => s.name === t.name).length).toBe(1);
  });

  it('open a conversation only: no fee, price or coverage promise, and a sender sign-off', () => {
    for (const t of INSURANCE_PARTNER_TEMPLATES) {
      expect(`${t.subject}\n${t.body}`, t.name).not.toMatch(/\$\d|per (quote|policy)|commission|guarantee/i);
      expect(t.body, t.name).toContain('{{senderName}}');
      expect(t.body, t.name).toContain('NAVEO Homes');
    }
  });

  it('name the right insurer and no other', () => {
    const proper = INSURANCE_PARTNER_TEMPLATES.filter(t => t.name.includes('Proper'));
    for (const t of proper) expect(t.body).toMatch(/Proper/);
    for (const t of INSURANCE_PARTNER_TEMPLATES.filter(t => t.name.includes('STR Guard'))) expect(t.body).not.toMatch(/Proper|Steadily|Sheldon|DeLuca/);
    for (const name of ['Uncle Sheldon', 'DeLuca']) {
      const t = INSURANCE_PARTNER_TEMPLATES.find(x => x.name.includes(name))!;
      expect(t.body).toContain(`Hi ${name}`);
      expect(t.body).not.toMatch(/Proper|Steadily|STR Guard/);
    }
  });
});

describe('suggestInsurancePartners', () => {
  const sellEarn = { path: 'sell_earn' as const };

  it('suggests nothing when the path creates no insurance need', () => {
    expect(suggestInsurancePartners({ path: 'sell_only' })).toBeNull();
    expect(suggestInsurancePartners({ path: 'investor_exit', seriousRental: true })).toBeNull();
  });

  it('leads with Proper for a serious mountain rental, with STR Guard as the alternative', () => {
    expect(suggestInsurancePartners({ ...sellEarn, seriousRental: true })?.partners).toEqual(['proper', 'str_guard']);
  });

  it('leads with STR Guard for a complex property, an independent-broker request or high wildfire risk', () => {
    expect(suggestInsurancePartners({ ...sellEarn, complexProperty: true })?.partners).toEqual(['str_guard', 'proper']);
    expect(suggestInsurancePartners({ ...sellEarn, wantsIndependentBroker: true, seriousRental: true })?.partners[0]).toBe('str_guard');
    expect(suggestInsurancePartners({ path: 'rent_then_list', wildfireRisk: 'high' })?.partners[0]).toBe('str_guard');
  });

  it('leads with Steadily when speed or a mixed strategy matters', () => {
    expect(suggestInsurancePartners({ ...sellEarn, speedOrMixedStrategy: true })?.partners[0]).toBe('steadily');
  });

  it('offers Proper and Steadily when the owner is unsure, never more than two choices', () => {
    const s = suggestInsurancePartners(sellEarn)!;
    expect(s.partners).toEqual(['proper', 'steadily']);
    for (const need of [{ ...sellEarn, complexProperty: true }, { ...sellEarn, seriousRental: true }, sellEarn]) expect(suggestInsurancePartners(need)!.partners.length).toBeLessThanOrEqual(2);
  });

  it('always reminds the team to confirm licensing, and adds the mitigation question when wildfire risk is elevated', () => {
    expect(suggestInsurancePartners(sellEarn)!.notes[0]).toMatch(/licensing/);
    expect(suggestInsurancePartners({ ...sellEarn, wildfireRisk: 'elevated' })!.notes.join(' ')).toMatch(/mitigation credits/);
    expect(suggestInsurancePartners({ ...sellEarn, wildfireRisk: 'low' })!.notes).toHaveLength(1);
  });
});

describe('insurance reference data', () => {
  it('marks every partner as unconfirmed and never states referral terms as fact', () => {
    for (const p of Object.values(INSURANCE_PARTNERS)) expect(p.unverified).toBe(true);
    expect(INSURANCE_PARTNERS.proper.referralProgram).toMatch(/confirm/i);
  });

  it('lists the wildfire tools and the mitigation credits with their caveats', () => {
    expect(WILDFIRE_TOOLS.map(t => t.provider)).toEqual(['Colorado State Forest Service', 'USDA Forest Service', 'First Street Foundation']);
    expect(WILDFIRE_TOOLS.filter(t => t.addressLookup).map(t => t.name)).toEqual(['Risk Factor wildfire score']);
    expect(MITIGATION_CREDITS[0].action).toMatch(/Defensible space/);
    expect(MITIGATION_CAVEATS.join(' ')).toMatch(/rarely automatic/);
  });

  it('writes a wildfire note only when exposure is elevated or high, and calls it a screening signal', () => {
    expect(wildfireNoteFor('unknown')).toBeNull();
    expect(wildfireNoteFor('low')).toBeNull();
    expect(wildfireNoteFor('high')).toMatch(/screening signal, not an underwriting decision/);
  });
});
