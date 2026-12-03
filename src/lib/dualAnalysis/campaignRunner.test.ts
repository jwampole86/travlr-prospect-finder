import { describe, expect, it } from 'vitest';
import { OUTREACH_BRANDS } from '@/lib/brands';
import { CAMPAIGN_STEPS, SEQUENCES, renderLaunchStep, type CampaignStep, type Variant } from './launchCampaign';
import { assignVariant, evaluateEnrollment, stopEventFor, type RunnerEnrollment, type RunnerLead } from './campaignRunner';
import { buildDualAnalysis, markReviewed } from './leadDualAnalysis';
import { sellEarnInput } from './testFixtures';

const DAY = 86_400_000;
const start = new Date('2026-12-01T15:00:00Z');
const at = (days: number) => new Date(start.getTime() + days * DAY);

const lead = (over: Partial<RunnerLead> = {}): RunnerLead => ({
  id: 'lead-1', email: 'dana@example.com', phone: '+13035550100', emailOptedOut: false, smsOptedOut: false, doNotContact: false, dealClosed: false, replied: false,
  analysisConfirmed: false, smsConsent: { granted: true, at: '2026-11-20T10:00:00Z', source: 'form', disclosure: 'I agree to receive SMS from NAVEO Homes.' }, inSendWindow: true,
  smsSentLast30Days: 0, lastSmsAt: null, lastEmailEngagementAt: null, emailEngaged: false, firstSmsAt: null, smsReplied: false, analysisEmailSentAt: null, analysisLinkClicked: false,
  leadScore: 50, actionNeeded: false, lastContactAt: null, agentEmailSentAt: null, agentReplied: false, analysisRequested: false, ...over,
});
const enrollment = (sequence: RunnerEnrollment['sequence'], path: RunnerEnrollment['path'] = null): RunnerEnrollment => ({ id: 'e1', sequence, startedAt: start, path });

const record = markReviewed(buildDualAnalysis(sellEarnInput), { reviewer: 'a@b.co' });
const links = { ctaUrl: 'https://avyropro.ai/request', secondaryUrl: 'https://cal.example.com/j', postalAddress: '1 Main St, Denver, CO 80202' };
const renderWith = (_l: RunnerLead, withLinks: Partial<typeof links> = links) => (step: CampaignStep, variant: Variant) =>
  renderLaunchStep(step, variant, { contactName: 'Dana', address: '12 Alpine Way, Breckenridge, CO', senderName: 'Jordan', brand: OUTREACH_BRANDS.homes, record: step.sequence === 'seq2' ? record : null }, withLinks);

const run = (e: RunnerEnrollment, l: RunnerLead, days: number, handled: string[] = [], withLinks?: Parameters<typeof renderWith>[1]) =>
  evaluateEnrollment({ enrollment: e, lead: l, now: at(days), handledStepIds: handled, render: renderWith(l, withLinks) });
const ids = (items: ReturnType<typeof run>['items'], action: string) => items.filter(i => i.action === action).map(i => i.step.id);

describe('assignVariant', () => {
  const step = CAMPAIGN_STEPS.find(s => s.id === 's1-email-1')!;
  it('is stable for a lead and step, and only returns a variant the step has', () => {
    expect(assignVariant('lead-1', step)).toBe(assignVariant('lead-1', step));
    for (let i = 0; i < 50; i++) expect(Object.keys(step.variants)).toContain(assignVariant(`lead-${i}`, step));
  });
  it('splits leads across all three variants roughly evenly', () => {
    const counts: Record<string, number> = { A: 0, B: 0, C: 0 };
    for (let i = 0; i < 3000; i++) counts[assignVariant(`lead-${i}`, step)]++;
    for (const v of ['A', 'B', 'C']) expect(counts[v]).toBeGreaterThan(850);
  });
  it('never assigns a variant a step does not have', () => {
    const two = CAMPAIGN_STEPS.find(s => s.id === 's1-email-2')!;
    for (let i = 0; i < 200; i++) expect(['A', 'B']).toContain(assignVariant(`x${i}`, two));
  });
});

describe('stopEventFor', () => {
  it.each([
    ['do not contact', { doNotContact: true }, 'do_not_contact'],
    ['an email unsubscribe', { emailOptedOut: true }, 'opted_out'],
    ['a text STOP', { smsOptedOut: true }, 'opted_out'],
    ['a closed deal', { dealClosed: true }, 'converted'],
    ['a reply', { replied: true }, 'replied'],
  ] as const)('stops on %s', (_n, over, event) => {
    expect(stopEventFor('seq1', lead(over))).toBe(event);
    expect(stopEventFor('seq2', lead(over))).toBe(event);
  });
  it('puts do-not-contact and opt-outs ahead of a reply', () => {
    expect(stopEventFor('seq1', lead({ replied: true, emailOptedOut: true }))).toBe('opted_out');
    expect(stopEventFor('seq1', lead({ replied: true, doNotContact: true }))).toBe('do_not_contact');
  });
  it('ends sequence 1 when the analysis is confirmed, but not sequence 2', () => {
    expect(stopEventFor('seq1', lead({ analysisConfirmed: true }))).toBe('analysis_sent');
    expect(stopEventFor('seq2', lead({ analysisConfirmed: true }))).toBeNull();
  });
  it('does not stop a healthy lead', () => {
    for (const s of Object.keys(SEQUENCES) as Array<keyof typeof SEQUENCES>) expect(stopEventFor(s, lead())).toBeNull();
  });
});

describe('evaluateEnrollment: sequence 1', () => {
  it('queues the day-0 email with its rendered text, variant and campaign name', () => {
    const r = run(enrollment('seq1'), lead(), 0);
    expect(r.stop).toBeNull();
    expect(ids(r.items, 'queue')).toEqual(['s1-email-1']);
    const item = r.items[0];
    expect(item.rendered?.campaignName).toBe(`NAVEO-Seq1-Initial-Email1-${item.variant}`);
    expect(item.rendered?.body).toContain('1 Main St, Denver, CO 80202');
    expect(item.rendered?.body).toContain(`utm_content=variant-${item.variant.toLowerCase()}`);
  });

  it('releases each later email on its day and not before', () => {
    const emails = (days: number, handled: string[], over: Partial<RunnerLead> = {}) => run(enrollment('seq1'), lead({ emailEngaged: true, ...over }), days, handled).items.filter(i => i.step.channel === 'email' && i.action === 'queue').map(i => i.step.id);
    expect(emails(2.9, ['s1-email-1'])).toEqual([]);
    expect(emails(3.1, ['s1-email-1'])).toEqual(['s1-email-2']);
    expect(ids(run(enrollment('seq1'), lead({ emailEngaged: true }), 7.1, ['s1-email-1', 's1-email-2']).items, 'queue')).toEqual(['s1-email-3']);
  });

  it('is complete once the last email is handled, and not before', () => {
    expect(run(enrollment('seq1'), lead(), 1, ['s1-email-1']).complete).toBe(false);
    const done = run(enrollment('seq1'), lead({ emailEngaged: true }), 14.5, ['s1-email-1', 's1-email-2', 's1-email-3']);
    expect(ids(done.items, 'queue')).toEqual(['s1-email-4']);
    expect(done.complete).toBe(true);
  });

  it('stops and queues nothing after a reply, even when messages are overdue', () => {
    const r = run(enrollment('seq1'), lead({ replied: true }), 20);
    expect(r).toMatchObject({ stop: 'replied', items: [], complete: false });
  });

  it('blocks an email step when the lead has no email address, rather than queueing it', () => {
    const r = run(enrollment('seq1'), lead({ email: null }), 0);
    expect(r.items[0]).toMatchObject({ action: 'blocked', reasons: ['No email address on the lead.'] });
  });

  it('holds, rather than drops, a message when the postal address or a link is not set up yet', () => {
    const noAddress = run(enrollment('seq1'), lead(), 0, [], { ctaUrl: links.ctaUrl });
    expect(noAddress.items[0].action).toBe('wait');
    expect(noAddress.items[0].reasons.join(' ')).toMatch(/postal address/);
    const noLink = run(enrollment('seq1'), lead(), 0, [], { postalAddress: links.postalAddress });
    expect(noLink.items[0].action).toBe('wait');
  });
});

describe('evaluateEnrollment: texts', () => {
  const smsDay = 2.1;
  it('waits for the 48-hour non-opener trigger, then queues the text for a consented lead', () => {
    expect(run(enrollment('seq1'), lead(), 1.5, ['s1-email-1']).items.filter(i => i.step.channel === 'sms')).toEqual([]);
    const r = run(enrollment('seq1'), lead(), smsDay, ['s1-email-1']);
    expect(ids(r.items, 'queue')).toEqual(['s1-sms-1']);
    expect(r.items[0].rendered?.body).toMatch(/Reply STOP to opt out/);
  });

  it('does not text a lead who opened an email', () => {
    const r = run(enrollment('seq1'), lead({ emailEngaged: true }), smsDay, ['s1-email-1']);
    expect(r.items.filter(i => i.step.channel === 'sms').every(i => i.action === 'wait')).toBe(true);
  });

  it('blocks the text for good when there is no consent, and holds it for quiet hours', () => {
    const noConsent = run(enrollment('seq1'), lead({ smsConsent: null }), smsDay, ['s1-email-1']);
    expect(noConsent.items[0]).toMatchObject({ action: 'blocked' });
    expect(noConsent.items[0].reasons.join(' ')).toMatch(/No SMS consent/);
    const night = run(enrollment('seq1'), lead({ inSendWindow: false }), smsDay, ['s1-email-1']);
    expect(night.items[0]).toMatchObject({ action: 'wait' });
  });

  it('blocks the text when the lead has no phone number', () => {
    expect(run(enrollment('seq1'), lead({ phone: null }), smsDay, ['s1-email-1']).items[0]).toMatchObject({ action: 'blocked', reasons: ['No phone number on the lead.'] });
  });

  it('lets a finished sequence complete even though its texts never fired', () => {
    expect(run(enrollment('seq1'), lead({ emailEngaged: true }), 15, ['s1-email-1', 's1-email-2', 's1-email-3', 's1-email-4']).complete).toBe(true);
  });
});

describe('evaluateEnrollment: sequence 2', () => {
  it('sends the analysis email first, with the confirmed numbers', () => {
    const r = run(enrollment('seq2', 'sell_earn'), lead(), 0);
    expect(ids(r.items, 'queue')).toContain('s2-email-1');
    const email = r.items.find(i => i.step.id === 's2-email-1')!;
    expect(email.rendered?.body).toContain('Recommended path: Sell + Earn');
  });

  it('uses only the day-2 email for the confirmed path', () => {
    const r = run(enrollment('seq2', 'sell_only'), lead(), 2.1, ['s2-email-1', 's2-sms-1']);
    expect(ids(r.items, 'queue')).toEqual(['s2-email-2-sell-only']);
  });

  it('texts the analysis 15 minutes later for a consented lead, and not before', () => {
    const e = enrollment('seq2', 'sell_earn');
    const early = evaluateEnrollment({ enrollment: e, lead: lead(), now: new Date(start.getTime() + 5 * 60_000), handledStepIds: ['s2-email-1'], render: renderWith(lead()) });
    expect(early.items.filter(i => i.step.id === 's2-sms-1').every(i => i.action === 'wait')).toBe(true);
    const later = evaluateEnrollment({ enrollment: e, lead: lead(), now: new Date(start.getTime() + 31 * 60_000), handledStepIds: ['s2-email-1'], render: renderWith(lead()) });
    expect(ids(later.items, 'queue')).toEqual(['s2-sms-1']);
  });

  it('keeps going after the analysis is confirmed, and finishes with the day-10 email', () => {
    const r = run(enrollment('seq2', 'sell_earn'), lead({ analysisConfirmed: true }), 10.2, ['s2-email-1', 's2-sms-1', 's2-email-2-sell-earn', 's2-sms-2', 's2-email-3']);
    expect(r.stop).toBeNull();
    expect(ids(r.items, 'queue')).toEqual(['s2-email-4']);
    expect(r.complete).toBe(true);
  });
});

describe('evaluateEnrollment: sequence 3', () => {
  it('queues the agent introduction without a property address and never texts agents at launch', () => {
    const r = run(enrollment('seq3'), lead(), 0);
    expect(ids(r.items, 'queue')).toEqual(['s3-email-1']);
    const later = run(enrollment('seq3'), lead(), 6, ['s3-email-1']);
    expect(later.items.filter(i => i.step.channel === 'sms')).toEqual([]);
  });
});
