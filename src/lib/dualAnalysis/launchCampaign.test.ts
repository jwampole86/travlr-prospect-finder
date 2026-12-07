import { describe, expect, it } from 'vitest';
import { OUTREACH_BRANDS } from '@/lib/brands';
import { buildDualAnalysis, markReviewed, usesDualAnalysis, type DualAnalysisRecord } from './leadDualAnalysis';
import { LAUNCH_TEMPLATES, LAUNCH_TEMPLATES_BY_ID } from './launchTemplates';
import {
  CAMPAIGN_STEPS, CRM_FIELDS, SEQUENCES, SMS_RULES, campaignName, crmFieldsFor, crmTagsFor, dueSteps, launchBlockers, launchReadiness, renderLaunchStep,
  smsDecision, smsKindFor, smsOptInText, smsTriggerMet, stepsFor, trackedUrl, type CampaignStep, type SmsLeadState, type Variant,
} from './launchCampaign';
import { sellEarnInput } from './testFixtures';

const reviewed = (finalPath?: Parameters<typeof markReviewed>[1]['finalPath']): DualAnalysisRecord =>
  markReviewed(buildDualAnalysis(sellEarnInput), { reviewer: 'agent@avyropro.ai', finalPath, overrideReason: finalPath ? 'test' : undefined });

const ctx = (record?: DualAnalysisRecord | null) => ({
  contactName: 'Dana', address: '12 Alpine Way, Breckenridge, CO', senderName: 'Jordan', brand: OUTREACH_BRANDS.homes, record,
});
const links = { ctaUrl: 'https://avyropro.ai/welcome#dual-analysis', secondaryUrl: 'https://cal.example.com/jordan?month=1', postalAddress: '1 Main St, Denver, CO 80202' };
const variantsOf = (s: CampaignStep) => (Object.keys(s.variants) as Variant[]);

describe('launch templates', () => {
  it('have unique ids and every step points at a template of the same channel', () => {
    expect(new Set(LAUNCH_TEMPLATES.map(t => t.id)).size).toBe(LAUNCH_TEMPLATES.length);
    for (const s of CAMPAIGN_STEPS) expect(LAUNCH_TEMPLATES_BY_ID[s.templateId]?.channel, s.id).toBe(s.channel);
  });

  it('put the compliance footer and postal address on every email, and STOP on every text', () => {
    for (const t of LAUNCH_TEMPLATES.filter(t => t.channel === 'email')) {
      expect(t.body, t.id).toContain('{{complianceFooter}}');
      expect(t.body, t.id).toContain('{{postalAddress}}');
    }
    for (const t of LAUNCH_TEMPLATES.filter(t => t.channel === 'sms')) expect(t.body, t.id).toMatch(/Reply STOP to opt out/);
  });

  it('name the brand, never AVYRO, in owner messages', () => {
    for (const t of LAUNCH_TEMPLATES.filter(t => t.audience === 'owner')) expect(`${t.subject ?? ''}${t.body}`, t.id).not.toMatch(/AVYRO/);
  });

  it('flag every template that quotes analysis numbers as needing a confirmed analysis', () => {
    for (const t of LAUNCH_TEMPLATES) if (usesDualAnalysis(`${t.subject ?? ''}\n${t.body}`)) expect(t.needsAnalysis, t.id).toBe(true);
  });
});

describe('campaign steps', () => {
  it('follow the sequence calendars', () => {
    const days = (id: 'seq1' | 'seq2' | 'seq3') => stepsFor(id).filter(s => s.channel === 'email' && !s.pathBranch).map(s => s.delayMinutes / 1440);
    expect(days('seq1')).toEqual([0, 3, 7, 14]);
    expect(days('seq2')).toEqual([0, 5, 10]);
    expect(days('seq3')).toEqual([0, 5, 12]);
    expect(stepsFor('seq2').filter(s => s.pathBranch).map(s => s.delayMinutes / 1440)).toEqual([2, 2, 2, 2]);
  });

  it('have unique ids, unique campaign names per variant, and variant A that matches the template', () => {
    expect(new Set(CAMPAIGN_STEPS.map(s => s.id)).size).toBe(CAMPAIGN_STEPS.length);
    const names = CAMPAIGN_STEPS.flatMap(s => variantsOf(s).map(v => campaignName(s, v)));
    expect(new Set(names).size).toBe(names.length);
    for (const s of CAMPAIGN_STEPS) {
      const t = LAUNCH_TEMPLATES_BY_ID[s.templateId];
      expect(s.variants.A, s.id).toBeDefined();
      if (s.channel === 'email') expect(s.variants.A?.subject, s.id).toBe(t.subject);
    }
  });

  it('sets preview text for every seq4-seq7 email variant so inbox snippets never fall back to body copy', () => {
    for (const s of CAMPAIGN_STEPS.filter(s => s.channel === 'email' && ['seq4', 'seq5', 'seq6', 'seq7'].includes(s.sequence))) {
      for (const v of variantsOf(s)) expect(s.variants[v]?.previewText, `${s.id}-${v}`).toBeTruthy();
    }
  });

  it('only change the subject on emails, and keep STOP on every text variant', () => {
    for (const s of CAMPAIGN_STEPS) for (const v of variantsOf(s)) {
      const copy = s.variants[v]!;
      if (s.channel === 'email') expect(copy.body, `${s.id}-${v}`).toBeUndefined();
      else expect(copy.body ?? LAUNCH_TEMPLATES_BY_ID[s.templateId].body, `${s.id}-${v}`).toMatch(/Reply STOP to opt out/);
    }
  });

  it('use the agreed naming convention', () => {
    expect(campaignName(CAMPAIGN_STEPS.find(s => s.id === 's1-email-1')!, 'A')).toBe('NAVEO-Seq1-Initial-Email1-A');
    expect(campaignName(CAMPAIGN_STEPS.find(s => s.id === 's2-email-2-sell-earn')!, 'C')).toBe('NAVEO-Seq2-Path-SellEarn-Email2-C');
    expect(campaignName(CAMPAIGN_STEPS.find(s => s.id === 's3-email-1')!, 'B')).toBe('NAVEO-Seq3-Agent-Email1-B');
  });

  it('keep agent outreach email-only at launch', () => {
    expect(CAMPAIGN_STEPS.filter(s => s.sequence === 'seq3' && s.channel === 'sms').every(s => !s.enabledAtLaunch)).toBe(true);
  });

  it('give the test priorities in the agreed order', () => {
    const ordered = CAMPAIGN_STEPS.filter(s => s.testPriority).sort((a, b) => a.testPriority! - b.testPriority!).map(s => s.id);
    expect(ordered).toEqual(['s1-email-1', 's2-email-1', 's1-sms-1', 's2-email-2-sell-earn', 's3-email-1']);
  });
});

describe('dueSteps', () => {
  const start = new Date('2026-12-01T15:00:00Z');
  const at = (days: number) => new Date(start.getTime() + days * 86_400_000);

  it('releases sequence 1 emails on days 0, 3, 7 and 14', () => {
    const emails = (days: number, sent: string[]) => dueSteps({ sequence: 'seq1', startedAt: start, now: at(days), sentStepIds: sent, channel: 'email' }).map(s => s.id);
    expect(emails(0, [])).toEqual(['s1-email-1']);
    expect(emails(3.1, ['s1-email-1'])).toEqual(['s1-email-2']);
    expect(emails(14, ['s1-email-1', 's1-email-2', 's1-email-3'])).toEqual(['s1-email-4']);
  });

  it('stops after any stop event', () => {
    for (const stoppedBy of SEQUENCES.seq1.stopEvents) expect(dueSteps({ sequence: 'seq1', startedAt: start, now: at(20), sentStepIds: [], stoppedBy })).toEqual([]);
  });

  it('sends only the day-2 email that matches the confirmed path', () => {
    const due = (path: Parameters<typeof dueSteps>[0]['path']) => dueSteps({ sequence: 'seq2', startedAt: start, now: at(2), sentStepIds: ['s2-email-1', 's2-sms-1'], path, channel: 'email' }).map(s => s.id);
    expect(due('sell_only')).toEqual(['s2-email-2-sell-only']);
    expect(due('investor_exit')).toEqual(['s2-email-2-investor-exit']);
    expect(due(null)).toEqual([]);
  });

  it('never releases a step that is switched off', () => {
    expect(dueSteps({ sequence: 'seq3', startedAt: start, now: at(30), sentStepIds: [], channel: 'sms' })).toEqual([]);
  });
});

describe('tracked links', () => {
  const step = CAMPAIGN_STEPS.find(s => s.id === 's2-email-2-sell-earn')!;
  it('adds the UTM parameters and keeps the existing query and fragment', () => {
    const url = new URL(trackedUrl('https://cal.example.com/jordan?month=1#slots', step, 'B')!);
    expect(Object.fromEntries(url.searchParams)).toEqual({ month: '1', utm_source: 'email', utm_medium: 'seq2', utm_campaign: 'path-sell-earn', utm_content: 'variant-b' });
    expect(url.hash).toBe('#slots');
  });
  it('tags texts as sms and rejects a link that is not a URL', () => {
    expect(trackedUrl('https://avyropro.ai/x', CAMPAIGN_STEPS.find(s => s.id === 's1-sms-1')!, 'A')).toContain('utm_source=sms');
    expect(trackedUrl('not a url', step, 'A')).toBeNull();
  });
});

describe('renderLaunchStep', () => {
  it('renders every step in every variant, completely, for a confirmed analysis', () => {
    for (const s of CAMPAIGN_STEPS.filter(s => s.enabledAtLaunch)) for (const v of variantsOf(s)) {
      const record = s.pathBranch ? reviewed(s.pathBranch === 'sell_earn' ? undefined : s.pathBranch) : reviewed();
      const out = renderLaunchStep(s, v, ctx(record), links);
      expect(out.ok, `${s.id}-${v}: ${out.ok ? '' : out.errors.join(' ')}`).toBe(true);
      if (out.ok) {
        expect(`${out.subject ?? ''}${out.body}`).not.toMatch(/\{\{/);
        expect(out.campaignName).toBe(campaignName(s, v));
        if (s.channel === 'email') expect(out.body).toContain('1 Main St, Denver, CO 80202');
      }
    }
  });

  it('renders the sample-email preview text and leaves SMS preview empty', () => {
    const email = CAMPAIGN_STEPS.find(s => s.id === 's5-email-1')!;
    const out = renderLaunchStep(email, 'A', ctx(reviewed()), links);
    expect(out.ok && out.previewText).toBe('Your confirmed sample for this property is ready.');

    const sms = CAMPAIGN_STEPS.find(s => s.id === 's7-sms-welcome')!;
    expect(sms.variants.A).not.toHaveProperty('previewText');
  });

  it('puts the analysis numbers and the tracked link into the analysis email', () => {
    const out = renderLaunchStep(CAMPAIGN_STEPS.find(s => s.id === 's2-email-1')!, 'B', ctx(reviewed()), links);
    expect(out.ok && out.subject).toBe('Sell + Earn is the stronger option for your property');
    if (out.ok) {
      expect(out.body).toContain('Recommended path: Sell + Earn');
      expect(out.body).toContain('Eligibility: Eligible');
      expect(out.body).toContain('utm_content=variant-b');
      expect(out.body).toContain('utm_campaign=analysis-ready');
    }
  });

  it('refuses to quote analysis numbers that a person has not confirmed', () => {
    const draft = buildDualAnalysis(sellEarnInput);
    const out = renderLaunchStep(CAMPAIGN_STEPS.find(s => s.id === 's2-email-1')!, 'A', ctx(draft), links);
    expect(out.ok).toBe(false);
    const subjectOnly = renderLaunchStep(CAMPAIGN_STEPS.find(s => s.id === 's2-email-1')!, 'B', ctx(draft), links);
    expect(subjectOnly.ok).toBe(false);
  });

  it('refuses an email with no postal address, a missing link, a bad link, an unknown variant or a switched-off step', () => {
    const e1 = CAMPAIGN_STEPS.find(s => s.id === 's1-email-1')!;
    expect(renderLaunchStep(e1, 'A', ctx(), { ...links, postalAddress: ' ' })).toMatchObject({ ok: false });
    expect(renderLaunchStep(e1, 'A', ctx(), { ...links, ctaUrl: undefined })).toMatchObject({ ok: false });
    expect(renderLaunchStep(e1, 'A', ctx(), { ...links, ctaUrl: 'nope' })).toMatchObject({ ok: false });
    expect(renderLaunchStep(CAMPAIGN_STEPS.find(s => s.id === 's1-email-2')!, 'C', ctx(), links)).toMatchObject({ ok: false });
    expect(renderLaunchStep(CAMPAIGN_STEPS.find(s => s.id === 's3-sms-1')!, 'A', ctx(), links)).toMatchObject({ ok: false });
  });

  it('renders agent emails without a property address', () => {
    const out = renderLaunchStep(CAMPAIGN_STEPS.find(s => s.id === 's3-email-1')!, 'C', { contactName: 'Sam', senderName: 'Jordan', brand: OUTREACH_BRANDS.homes }, links);
    expect(out.ok).toBe(true);
    if (out.ok) expect(out.body).toContain('Hi Sam,');
  });

  it('renders the not-eligible analysis honestly', () => {
    const record = markReviewed(buildDualAnalysis({ ...sellEarnInput, path: { ...sellEarnInput.path, eligibility: 'not_eligible', rental: null } }), { reviewer: 'a@b.co' });
    const out = renderLaunchStep(CAMPAIGN_STEPS.find(s => s.id === 's2-email-2-sell-only')!, 'A', ctx(record), links);
    expect(out.ok).toBe(true);
    if (out.ok) expect(out.body).toContain('Sell only');
  });
});

describe('CRM mapping', () => {
  it('stays Pending and empty until a person confirms the analysis', () => {
    expect(crmFieldsFor(buildDualAnalysis(sellEarnInput))).toMatchObject({ dual_path_recommendation: 'Pending', sale_estimate: null, analysis_completed_date: null });
    expect(crmTagsFor(buildDualAnalysis(sellEarnInput))).toEqual([]);
  });
  it('maps a confirmed analysis to the agreed fields and tags', () => {
    const r = reviewed();
    const f = crmFieldsFor(r);
    expect(f).toMatchObject({ dual_path_recommendation: 'Sell + Earn', eligibility_status: 'Fully Eligible', preferred_language: 'English' });
    expect(f.sale_estimate).toBe(Math.round(r.sale.valueMid));
    expect(crmTagsFor(r, { smsConsented: true, sequencesStarted: ['seq1'] })).toEqual(['path-sell-earn', 'seq2-analysis-delivered', 'eligibility-fully-eligible', 'seq1-initial-outreach', 'sms-consented']);
    expect(CRM_FIELDS.map(c => c.key)).toContain('path_confidence');
  });
});

describe('SMS rules', () => {
  const now = new Date('2026-12-02T18:00:00Z');
  const ok: SmsLeadState = {
    consent: { granted: true, at: '2026-11-20T10:00:00Z', source: 'https://avyropro.ai/request', disclosure: smsOptInText('NAVEO Homes').checkbox },
    status: 'active', optedOut: false, replied: false, inSendWindow: true, smsSentLast30Days: 1, lastSmsAt: null, lastEmailEngagementAt: null,
  };

  it('allows a text for a consented, active lead inside the window', () => {
    expect(smsDecision(ok, 'marketing', now)).toEqual({ send: true, reasons: [], retryable: true });
  });

  it.each([
    ['no consent', { consent: null }, /No SMS consent/],
    ['consent not granted', { consent: { granted: false } }, /No SMS consent/],
    ['consent without its record', { consent: { granted: true, at: '2026-11-20T10:00:00Z' } }, /missing its date, source/],
    ['opted out', { optedOut: true }, /opted out/],
    ['unsubscribed', { status: 'unsubscribed' as const }, /unsubscribed/],
    ['do not contact', { status: 'do_not_contact' as const }, /do not contact/],
    ['converted', { status: 'converted' as const }, /converted/],
    ['replied', { replied: true }, /replied/],
    ['quiet hours', { inSendWindow: false }, /9am to 8pm/],
    ['a text in the last 24 hours', { lastSmsAt: new Date(now.getTime() - 3_600_000) }, /last 24 hours/],
    ['the 30-day cap', { smsSentLast30Days: SMS_RULES.maxPer30Days }, /limit is reached/],
    ['an email opened today', { lastEmailEngagementAt: new Date(now.getTime() - 3_600_000) }, /opened or clicked/],
  ])('blocks a marketing text for %s', (_name, over, reason) => {
    const d = smsDecision({ ...ok, ...over } as SmsLeadState, 'marketing', now);
    expect(d.send).toBe(false);
    expect(d.reasons.join(' ')).toMatch(reason);
  });

  it('marks quiet hours, a recent text, the cap and an email open as temporary, and consent, opt-outs, status and replies as permanent', () => {
    for (const over of [{ inSendWindow: false }, { smsSentLast30Days: SMS_RULES.maxPer30Days }, { lastSmsAt: new Date(now.getTime() - 3_600_000) }, { lastEmailEngagementAt: new Date(now.getTime() - 3_600_000) }]) {
      expect(smsDecision({ ...ok, ...over } as SmsLeadState, 'marketing', now)).toMatchObject({ send: false, retryable: true });
    }
    for (const over of [{ consent: null }, { optedOut: true }, { status: 'converted' as const }, { replied: true }, { consent: { granted: true } }]) {
      expect(smsDecision({ ...ok, ...over } as SmsLeadState, 'marketing', now)).toMatchObject({ send: false, retryable: false });
    }
    expect(smsDecision({ ...ok, inSendWindow: false, optedOut: true }, 'marketing', now).retryable).toBe(false);
  });

  it('lets a requested analysis text past the cap and the email hold, but never past consent, quiet hours or opt-outs', () => {
    const busy = { ...ok, smsSentLast30Days: 9, lastEmailEngagementAt: new Date(now.getTime() - 3_600_000) };
    expect(smsDecision(busy, 'transactional', now).send).toBe(true);
    expect(smsDecision({ ...busy, consent: null }, 'transactional', now).send).toBe(false);
    expect(smsDecision({ ...busy, inSendWindow: false }, 'transactional', now).send).toBe(false);
    expect(smsDecision({ ...busy, optedOut: true }, 'transactional', now).send).toBe(false);
    expect(smsKindFor(CAMPAIGN_STEPS.find(s => s.id === 's2-sms-1')!, true)).toBe('transactional');
    expect(smsKindFor(CAMPAIGN_STEPS.find(s => s.id === 's2-sms-1')!, false)).toBe('marketing');
    expect(smsKindFor(CAMPAIGN_STEPS.find(s => s.id === 's1-sms-1')!, true)).toBe('marketing');
  });
});

describe('SMS triggers', () => {
  const now = new Date('2026-12-10T18:00:00Z');
  const ago = (hours: number) => new Date(now.getTime() - hours * 3_600_000);

  it('sends the sequence 1 text only to non-openers after 48 hours', () => {
    expect(smsTriggerMet('unopened_48h', { now, sequenceStartedAt: ago(47) })).toBe(false);
    expect(smsTriggerMet('unopened_48h', { now, sequenceStartedAt: ago(49) })).toBe(true);
    expect(smsTriggerMet('unopened_48h', { now, sequenceStartedAt: ago(49), emailEngaged: true })).toBe(false);
  });
  it('sends one reminder 5 days after the first text if there is still no engagement', () => {
    expect(smsTriggerMet('quiet_5d_after_first_sms', { now, firstSmsAt: ago(119) })).toBe(false);
    expect(smsTriggerMet('quiet_5d_after_first_sms', { now, firstSmsAt: ago(121) })).toBe(true);
    expect(smsTriggerMet('quiet_5d_after_first_sms', { now, firstSmsAt: ago(121), smsReplied: true })).toBe(false);
  });
  it('waits 15 minutes after the analysis is confirmed', () => {
    expect(smsTriggerMet('analysis_complete', { now, analysisCompletedAt: new Date(now.getTime() - 10 * 60_000) })).toBe(false);
    expect(smsTriggerMet('analysis_complete', { now, analysisCompletedAt: new Date(now.getTime() - 20 * 60_000) })).toBe(true);
    expect(smsTriggerMet('analysis_complete', { now })).toBe(false);
  });
  it('nudges 48 hours after the analysis email only if the link was not clicked', () => {
    expect(smsTriggerMet('no_click_48h', { now, analysisEmailSentAt: ago(50) })).toBe(true);
    expect(smsTriggerMet('no_click_48h', { now, analysisEmailSentAt: ago(50), analysisLinkClicked: true })).toBe(false);
  });
  it('flags high-score or action-needed leads that have not been contacted for a week', () => {
    expect(smsTriggerMet('action_needed', { now, leadScore: 80 })).toBe(true);
    expect(smsTriggerMet('action_needed', { now, leadScore: 80, lastContactAt: ago(24) })).toBe(false);
    expect(smsTriggerMet('action_needed', { now, leadScore: 60 })).toBe(false);
    expect(smsTriggerMet('action_needed', { now, leadScore: 60, actionNeeded: true, lastContactAt: ago(24 * 8) })).toBe(true);
  });
  it('follows up with an agent after 5 days of silence', () => {
    expect(smsTriggerMet('agent_no_reply_5d', { now, agentEmailSentAt: ago(130) })).toBe(true);
    expect(smsTriggerMet('agent_no_reply_5d', { now, agentEmailSentAt: ago(130), agentReplied: true })).toBe(false);
  });
});

describe('opt-in wording and launch readiness', () => {
  it('names the brand and carries every required disclosure', () => {
    const t = smsOptInText('NAVEO Homes');
    for (const text of [t.checkbox, t.short, t.phoneScript]) {
      expect(text).toContain('NAVEO Homes');
      expect(text).toMatch(/STOP/);
      expect(text).toMatch(/rates may apply/);
      expect(text).toMatch(/not (a condition of purchase|required)/i);
    }
    expect(t.stopConfirmation).toMatch(/No further messages/);
  });

  it('blocks launch until the address, links, STOP test, opt-in form and legal review are done', () => {
    expect(launchBlockers({}).map(b => b.id)).toEqual(['postal-address', 'cta-url', 'booking-url', 'sms-opt-in', 'stop-handling', 'attorney-review']);
    const ready = { postalAddress: '1 Main St, Denver, CO', ctaUrl: 'https://avyropro.ai/a', bookingUrl: 'https://cal.example.com/x', smsOptInFormLive: true, stopHandlingTested: true, attorneyReviewedSmsFlow: true };
    expect(launchBlockers(ready)).toEqual([]);
    expect(launchReadiness(ready).find(i => i.id === 'utm-links')?.done).toBe(false);
  });
});
