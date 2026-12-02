import { describe, expect, it } from 'vitest';
import { OUTREACH_BRANDS } from '@/lib/brands';
import { buildDualAnalysis, markReviewed, usesDualAnalysis, type DualAnalysisRecord } from './leadDualAnalysis';
import { DUAL_TEMPLATES, DUAL_TEMPLATES_BY_ID, dueSequenceSteps, nurtureTemplateFor, renderDualTemplate, type RenderContext } from './templates';
import { sellEarnInput } from './testFixtures';

const reviewed = (over: Partial<typeof sellEarnInput.path> = {}, finalPath?: Parameters<typeof markReviewed>[1]['finalPath']): DualAnalysisRecord =>
  markReviewed(buildDualAnalysis({ ...sellEarnInput, path: { ...sellEarnInput.path, ...over } }), { reviewer: 'agent@avyropro.ai', finalPath, overrideReason: finalPath ? 'test' : undefined });

const ctx = (record?: DualAnalysisRecord | null): RenderContext => ({
  contactName: 'Dana', address: '12 Alpine Way, Breckenridge, CO', senderName: 'Jordan', brand: OUTREACH_BRANDS.stays, localBlurb: 'we manage homes across Summit County', record,
  extra: { meetingTime: 'Thursday at 2pm' },
});

describe('template catalogue', () => {
  it('has unique ids and a template for every launch number except the co-host one', () => {
    expect(new Set(DUAL_TEMPLATES.map(t => t.id)).size).toBe(DUAL_TEMPLATES.length);
    const numbers = new Set(DUAL_TEMPLATES.map(t => t.number));
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]) expect(numbers.has(n)).toBe(true);
  });

  it('puts the shared compliance footer on every email', () => {
    for (const t of DUAL_TEMPLATES.filter(t => t.channel === 'email')) expect(t.body).toContain('{{complianceFooter}}');
  });

  it('puts STOP opt-out language on every text except the opt-out confirmation', () => {
    for (const t of DUAL_TEMPLATES.filter(t => t.channel === 'sms' && t.step !== 'opt_out_confirmation')) expect(t.body).toMatch(/Reply STOP to opt out/);
  });

  it('marks every template that quotes analysis numbers as needing a reviewed analysis', () => {
    for (const t of DUAL_TEMPLATES) if (usesDualAnalysis(`${t.subject ?? ''}\n${t.body}`)) expect(t.needsAnalysis, t.id).toBe(true);
  });

  it('renders every template completely with a reviewed analysis', () => {
    for (const t of DUAL_TEMPLATES) {
      const record = t.path ? reviewed({}, t.path === 'sell_earn' ? undefined : t.path) : reviewed();
      const out = renderDualTemplate(t, ctx(record));
      expect(out.ok, `${t.id}: ${out.ok ? '' : out.errors.join(' ')}`).toBe(true);
      if (out.ok) expect(`${out.subject ?? ''}${out.body}`).not.toMatch(/\{\{/);
    }
  });

  it('keeps texts short and promises nothing', () => {
    for (const t of DUAL_TEMPLATES.filter(t => t.channel === 'sms')) {
      const out = renderDualTemplate(t, ctx(reviewed()));
      expect(out.ok && out.body.length).toBeLessThan(321);
      expect(t.body).not.toMatch(/guarantee|promise/i);
    }
  });
});

describe('renderDualTemplate', () => {
  it('quotes the real numbers in the analysis email and the footer', () => {
    const out = renderDualTemplate(DUAL_TEMPLATES_BY_ID['dual-analysis-email'], ctx(reviewed()));
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.subject).toBe('Your sale and temporary rental analysis for 12 Alpine Way, Breckenridge, CO');
    expect(out.body).toContain('$770,800');
    expect(out.body).toContain('$11,874');
    expect(out.body).toContain('Suggested path: Sell + Earn');
    expect(out.body).toContain('licensed partner brokerages');
    expect(out.body).toContain('NAVEO Stays');
  });

  it('refuses an analysis-based template until a person has reviewed it', () => {
    const pending = buildDualAnalysis(sellEarnInput);
    const out = renderDualTemplate(DUAL_TEMPLATES_BY_ID['dual-analysis-email'], ctx(pending));
    expect(out).toMatchObject({ ok: false });
    expect(renderDualTemplate(DUAL_TEMPLATES_BY_ID['dual-analysis-email'], ctx(null)).ok).toBe(false);
  });

  it('lets the initial outreach go to a lead with no analysis', () => {
    expect(renderDualTemplate(DUAL_TEMPLATES_BY_ID['dual-initial-email'], ctx(null)).ok).toBe(true);
  });

  it('blocks when the address or sender is missing', () => {
    const t = DUAL_TEMPLATES_BY_ID['dual-initial-sms'];
    expect(renderDualTemplate(t, { ...ctx(), address: '' })).toMatchObject({ ok: false });
    expect(renderDualTemplate(t, { ...ctx(), senderName: null })).toMatchObject({ ok: false });
  });

  it('falls back to "there" and neutral wording with a warning', () => {
    const out = renderDualTemplate(DUAL_TEMPLATES_BY_ID['dual-follow-up-1-email'], { ...ctx(), contactName: null, localBlurb: null });
    expect(out.ok).toBe(true);
    if (out.ok) { expect(out.body).toContain('Hi there,'); expect(out.warnings.length).toBe(2); }
  });

  it('fails on a field it cannot fill', () => {
    const out = renderDualTemplate(DUAL_TEMPLATES_BY_ID['dual-meeting-email'], { ...ctx(), extra: {} });
    expect(out).toMatchObject({ ok: false });
    expect(!out.ok && out.errors[0]).toMatch(/meetingTime/);
  });

  it('will not quote rental income for a nurture path when the analysis has no rental result', () => {
    const record = reviewed({ eligibility: 'not_eligible' }, 'sell_earn');
    expect(renderDualTemplate(DUAL_TEMPLATES_BY_ID['dual-nurture-sell-earn'], ctx(record))).toMatchObject({ ok: false });
  });

  it('uses NAVEO Homes for a sale listing brand', () => {
    const out = renderDualTemplate(DUAL_TEMPLATES_BY_ID['dual-initial-sms'], { ...ctx(), brand: OUTREACH_BRANDS.homes });
    expect(out.ok && out.body).toContain('NAVEO Homes');
  });
});

describe('sequence selection', () => {
  it('picks the nurture template from the confirmed path, not the suggestion', () => {
    expect(nurtureTemplateFor(reviewed())?.id).toBe('dual-nurture-sell-earn');
    expect(nurtureTemplateFor(reviewed({}, 'sell_only'))?.id).toBe('dual-nurture-sell-only');
    expect(nurtureTemplateFor(reviewed({}, 'rent_then_list'))?.id).toBe('dual-nurture-stays');
    expect(nurtureTemplateFor(reviewed({}, 'investor_exit'))?.id).toBe('dual-nurture-investor-exit');
  });

  it('gives no nurture template before review', () => {
    expect(nurtureTemplateFor(buildDualAnalysis(sellEarnInput))).toBeNull();
    expect(nurtureTemplateFor(null)).toBeNull();
  });

  const start = new Date('2026-12-01T12:00:00Z');
  const at = (days: number) => new Date(start.getTime() + days * 86_400_000);

  it('releases follow-ups as their day arrives, in order, skipping those already sent', () => {
    expect(dueSequenceSteps({ startedAt: start, now: at(1), channel: 'email', sentIds: [] }).map(t => t.id)).toEqual(['dual-initial-email']);
    expect(dueSequenceSteps({ startedAt: start, now: at(8), channel: 'email', sentIds: ['dual-initial-email'] }).map(t => t.id))
      .toEqual(['dual-follow-up-1-email', 'dual-follow-up-2-email']);
    expect(dueSequenceSteps({ startedAt: start, now: at(14), channel: 'sms', sentIds: ['dual-initial-sms', 'dual-follow-up-1-sms'] }).map(t => t.id))
      .toEqual(['dual-final-sms']);
  });

  it('stops the sequence on a reply, a booked call, an opt-out or when the analysis is sent', () => {
    for (const stoppedBy of ['replied', 'call_booked', 'opted_out', 'do_not_contact', 'analysis_sent'] as const) {
      expect(dueSequenceSteps({ startedAt: start, now: at(20), channel: 'email', sentIds: [], stoppedBy })).toEqual([]);
    }
  });
});
