import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MessageCard, type Message } from './CampaignSequencesView';

const base: Message = {
  id: 'm1', lead_id: 'L1', step_id: 's1-email-1', variant: 'B', channel: 'email', campaign_name: 'NAVEO-Seq1-Initial-Email1-B', status: 'pending_approval',
  subject: 'See both options before you decide', body: 'Hi Dana,\n\nMost owners only look at one option.', reasons: [], due_at: '2026-12-01T15:00:00Z', decided_by: null, decided_at: null, sent_at: null, address: '12 Alpine Way, Breckenridge, CO',
};
const render = (m: Message) => renderToStaticMarkup(<MessageCard m={m} busy={false} anyBusy={false} onAct={() => {}} onStop={() => {}} />);

describe('MessageCard', () => {
  it('shows what will be sent, to whom, under which campaign name', () => {
    const html = render(base);
    for (const text of ['NAVEO-Seq1-Initial-Email1-B', '12 Alpine Way, Breckenridge, CO', 'See both options before you decide', 'Most owners only look at one option.']) expect(html).toContain(text);
  });

  it('offers approve, skip and the manual stops while waiting for approval', () => {
    const html = render(base);
    for (const text of ['Approve and send', 'Skip', 'They replied', 'Call booked']) expect(html).toContain(text);
  });

  it('offers no actions once a message has been handled, and says who handled it', () => {
    const html = render({ ...base, status: 'sent', decided_by: 'admin@avyropro.ai', decided_at: '2026-12-01T16:00:00Z' });
    expect(html).not.toContain('Approve and send');
    expect(html).toContain('Approved and sent by admin@avyropro.ai');
  });

  it('shows why a message is blocked', () => {
    const html = render({ ...base, status: 'blocked', reasons: ['No SMS consent on record.'], channel: 'sms', subject: null });
    expect(html).toContain('No SMS consent on record.');
    expect(html).not.toContain('Approve and send');
  });
});
