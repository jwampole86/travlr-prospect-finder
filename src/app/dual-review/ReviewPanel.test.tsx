import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { draftFromLead, type DraftLead } from '@/lib/dualAnalysis/draft';
import ReviewPanel, { type QueueItem } from './ReviewPanel';

const lead: DraftLead = { id: 'l1', price: 820_000, price_type: 'sale', regulation_status: 'Allowed', estimated_adr: 285, estimated_occupancy: 62, estimated_gross_monthly: 5_300, estimated_net_monthly: 2_970 };

function item(over: Partial<DraftLead> = {}): QueueItem {
  const d = draftFromLead({ ...lead, ...over });
  if (!d.ok) throw new Error('expected a draft');
  return { id: 'l1', address: '12 Alpine Way, Breckenridge, CO', state: 'CO', beds: 3, baths: 2, price: 820_000, score: 81, regulation: over.regulation_status ?? 'Allowed', record: d.record, inputs: d.inputs };
}
const render = (i: QueueItem) => renderToStaticMarkup(<ReviewPanel item={i} onConfirmed={() => {}} />);

describe('ReviewPanel', () => {
  const html = render(item());

  it('shows the lead, the suggested path and a confirm button for that path', () => {
    for (const text of ['12 Alpine Way, Breckenridge, CO', 'prospect score 81', 'Suggested path', 'Sell + Earn', 'Confirm Sell + Earn']) expect(html).toContain(text);
  });

  it('shows both analyses and the sensitivity cases', () => {
    for (const text of ['$779,000 to $861,000', 'Net proceeds', 'Net temporary income', 'How much the rental number moves', 'Lower bookings and rate']) expect(html).toContain(text);
  });

  it('says where the numbers came from and which were assumed', () => {
    expect(html).toContain('Where these numbers came from');
    expect(html).toContain('listing price');
    expect(html).toMatch(/Assumed, not known: Sale window \(4 months\), Ready to rent \(ready\), Setup cost \(\$0\)/);
  });

  it('makes the review an explicit human step', () => {
    expect(html).toContain('Confirming records your name and the time');
    expect(html).toContain('AI second opinion (Anthropic)');
    expect(html).toContain('Ask for a second opinion');
  });

  it('lets the reviewer keep the suggestion or pick another path, and lists the other three', () => {
    expect(html).toContain('Keep the suggestion: Sell + Earn');
    for (const p of ['Sell only', 'Rent while preparing to list', 'Investor exit']) expect(html).toContain(`>${p}</option>`);
  });

  it('blocks confirming a conditional analysis until the condition is written', () => {
    const conditional = render(item({ regulation_status: 'Restricted' }));
    expect(conditional).toContain('What is the condition?');
    expect(conditional).toContain('Add the condition above before you can confirm a conditional analysis.');
    expect(conditional).toMatch(/<button[^>]*disabled=""[^>]*>(?:(?!<\/button>).)*Confirm/);
  });

  it('shows no rental income for a prohibited market and suggests Sell only', () => {
    const prohibited = render(item({ regulation_status: 'Prohibited' }));
    expect(prohibited).toContain('Not eligible, so no rental income is projected.');
    expect(prohibited).toContain('Confirm Sell only');
  });

  it('shows a saved AI opinion as advice only', () => {
    const base = item();
    const withAi: QueueItem = { ...base, record: { ...base.record, aiReview: { verdict: 'questions', summary: 'Check the ADR.', issues: [{ severity: 'medium', topic: 'ADR', note: 'Looks high for the area.' }], suggestedPath: 'sell_only', missingCaveats: [], checks: [], model: 'm', reviewedAt: '2026-12-02T00:00:00Z' } } };
    const out = render(withAi);
    expect(out).toContain('Check the ADR.');
    expect(out).toContain('It suggests Sell only instead. That is advice only: you decide.');
    expect(out).toContain('Ask again');
  });
});
