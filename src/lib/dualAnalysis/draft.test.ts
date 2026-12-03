import { describe, expect, it } from 'vitest';
import { markReviewed } from './leadDualAnalysis';
import { DEFAULTS, buildFromInputs, draftFromLead, inputsFromLead, inputsFromRecord, parseInputs, type DraftInputs, type DraftLead } from './draft';

const lead = (over: Partial<DraftLead> = {}): DraftLead => ({
  id: 'l1', price: 820_000, price_type: 'sale', regulation_status: 'Allowed', estimated_adr: 285, estimated_occupancy: 62, estimated_gross_monthly: 5_300, estimated_net_monthly: 2_970, ...over,
});

describe('inputsFromLead', () => {
  it('maps a lead with a sale price, an allowed market and a rental estimate', () => {
    const r = inputsFromLead(lead());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.inputs).toMatchObject({ eligibility: 'eligible', value: 820_000, occupancy: 62, adr: 285, months: DEFAULTS.months, ready: true });
    expect(r.inputs.expenseRatio).toBe(44); // 1 - 2970/5300 = 44%
    expect(r.meta.defaulted).toEqual(['months', 'ready', 'setup']);
    expect(r.meta.notes.join(' ')).toMatch(/listing price/);
  });

  it('falls back to the default operating-cost ratio, and says so, when the lead has no usable gross and net', () => {
    const r = inputsFromLead(lead({ estimated_gross_monthly: null, estimated_net_monthly: null }));
    expect(r.ok && r.inputs.expenseRatio).toBe(DEFAULTS.expenseRatio);
    expect(r.ok && r.meta.defaulted).toContain('expenseRatio');
    const odd = inputsFromLead(lead({ estimated_gross_monthly: 1_000, estimated_net_monthly: 990 }));
    expect(odd.ok && odd.meta.defaulted).toContain('expenseRatio');
  });

  it('maps the regulation status to eligibility', () => {
    expect(inputsFromLead(lead({ regulation_status: 'Restricted' }))).toMatchObject({ ok: true, inputs: { eligibility: 'conditional', conditionNote: '' } });
    expect(inputsFromLead(lead({ regulation_status: 'Prohibited' }))).toMatchObject({ ok: true, inputs: { eligibility: 'not_eligible' } });
  });

  it('needs no rental estimate when rentals are prohibited', () => {
    expect(inputsFromLead(lead({ regulation_status: 'Prohibited', estimated_adr: null, estimated_occupancy: null })).ok).toBe(true);
  });

  it.each([
    ['a rental listing', { price_type: 'rent' }, 'no_sale_price'],
    ['no price', { price: null }, 'no_sale_price'],
    ['a zero price', { price: 0 }, 'no_sale_price'],
    ['an unknown regulation status', { regulation_status: 'Unknown' }, 'regulation_unknown'],
    ['no regulation status', { regulation_status: null }, 'regulation_unknown'],
    ['no ADR', { estimated_adr: null }, 'no_rental_estimate'],
    ['no occupancy', { estimated_occupancy: null }, 'no_rental_estimate'],
  ] as const)('skips a lead with %s rather than inventing a number', (_name, over, reason) => {
    expect(inputsFromLead(lead(over as Partial<DraftLead>))).toEqual({ ok: false, reason });
  });
});

describe('draftFromLead', () => {
  it('builds a pending analysis with the draft notes attached', () => {
    const r = draftFromLead(lead());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.record.review.status).toBe('pending');
    expect(r.record.draft?.source).toBe('lead_data');
    expect(r.record.sale.valueMid).toBe(820_000);
    expect(r.record.recommendation.path).toBe('sell_earn');
  });

  it('suggests Sell only when rentals are prohibited and has no rental income', () => {
    const r = draftFromLead(lead({ regulation_status: 'Prohibited' }));
    expect(r.ok && r.record.recommendation.path).toBe('sell_only');
    expect(r.ok && r.record.rental.netIncome).toBeNull();
  });

  it('cannot be confirmed as conditional until the reviewer adds a note', () => {
    const r = draftFromLead(lead({ regulation_status: 'Restricted' }));
    if (!r.ok) throw new Error('expected a draft');
    expect(r.record.recommendation.flags).toContain('conditional_note_required');
    expect(() => markReviewed(r.record, { reviewer: 'a@b.co' })).toThrow(/note/);
    const edited = buildFromInputs({ ...r.inputs, conditionNote: 'Permit cap: waitlist in this basin' });
    expect(() => markReviewed(edited, { reviewer: 'a@b.co' })).not.toThrow();
  });
});

describe('inputsFromRecord and buildFromInputs', () => {
  const inputs: DraftInputs = {
    eligibility: 'eligible', conditionNote: '', conditionalShort: false, value: 820_000, months: 4, occupancy: 62, adr: 285, expenseRatio: 44, setup: 0,
    ready: true, needsFastSale: false, investorBuyer: false, trailingNet12m: null,
  };

  it('round-trips the editable numbers through a stored record', () => {
    expect(inputsFromRecord(buildFromInputs(inputs))).toEqual(inputs);
    const rich = { ...inputs, eligibility: 'conditional' as const, conditionNote: 'Permit pending', conditionalShort: true, needsFastSale: true, investorBuyer: true, trailingNet12m: 31_000, setup: 2_500 };
    expect(inputsFromRecord(buildFromInputs(rich))).toEqual(rich);
  });

  it('responds to the numbers', () => {
    const base = buildFromInputs(inputs).rental.netIncome!;
    expect(buildFromInputs({ ...inputs, occupancy: 30 }).rental.netIncome!).toBeLessThan(base);
    expect(buildFromInputs({ ...inputs, needsFastSale: true }).recommendation.path).toBe('sell_only');
    expect(buildFromInputs({ ...inputs, trailingNet12m: 24_000, investorBuyer: true }).recommendation.path).toBe('investor_exit');
  });
});

describe('parseInputs', () => {
  const good = { eligibility: 'eligible', conditionNote: '', conditionalShort: false, value: 500_000, months: 4, occupancy: 60, adr: 250, expenseRatio: 44, setup: 0, ready: true, needsFastSale: false, investorBuyer: false, trailingNet12m: null };

  it('accepts a complete set of inputs', () => {
    expect(parseInputs(good)).toMatchObject({ ok: true, inputs: { value: 500_000, months: 4 } });
  });

  it.each([
    ['not an object', 'x'],
    ['a bad eligibility', { ...good, eligibility: 'maybe' }],
    ['a value below the limit', { ...good, value: 10 }],
    ['an occupancy above 95', { ...good, occupancy: 120 }],
    ['an ADR that is not a number', { ...good, adr: '250' }],
    ['a NaN months', { ...good, months: Number.NaN }],
    ['a missing boolean', { ...good, ready: undefined }],
    ['an absurd trailing income', { ...good, trailingNet12m: 9e12 }],
  ])('rejects %s', (_name, raw) => {
    expect(parseInputs(raw).ok).toBe(false);
  });

  it('trims an over-long note and rounds months', () => {
    const r = parseInputs({ ...good, conditionNote: 'x'.repeat(900), months: 4.6 });
    expect(r.ok && r.inputs.conditionNote.length).toBe(500);
    expect(r.ok && r.inputs.months).toBe(5);
  });
});
