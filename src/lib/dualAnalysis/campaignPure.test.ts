import { describe, expect, it } from 'vitest';
import { buildCampaignEmail } from './campaignEmail';
import { DEFAULT_SETTINGS, SETTING_COLUMNS, parseSettingsPatch, readinessFor } from './campaignSettings';

describe('buildCampaignEmail', () => {
  const { html, text } = buildCampaignEmail('Hi Dana,\n\nSee https://avyropro.ai/a?x=1&y=2.\n\n<script>alert(1)</script> & more', 'https://avyropro.ai/api/cadence/unsubscribe?token=abc', 'Sale net and rental net, eligibility first.');

  it('puts a working unsubscribe link in both the html and the plain text', () => {
    expect(html).toContain('<a href="https://avyropro.ai/api/cadence/unsubscribe?token=abc"');
    expect(text.endsWith('Unsubscribe: https://avyropro.ai/api/cadence/unsubscribe?token=abc')).toBe(true);
  });

  it('adds escaped hidden preview text', () => {
    expect(html).toContain('Sale net and rental net, eligibility first.');
  });

  it('escapes anything that looks like markup', () => {
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt; &amp; more');
  });

  it('links addresses, keeps trailing punctuation outside the link, and keeps the line breaks', () => {
    expect(html).toContain('<a href="https://avyropro.ai/a?x=1&amp;y=2"');
    expect(html).toContain('</a>.');
    expect(html).toContain('white-space:pre-wrap');
    expect(text).toContain('Hi Dana,\n\nSee https://avyropro.ai/a?x=1&y=2.');
  });

  it('only links http and https addresses', () => {
    expect(buildCampaignEmail('javascript:alert(1) and ftp://x.y', 'https://u.test').html).not.toContain('<a href="javascript');
  });
});

describe('parseSettingsPatch', () => {
  it('accepts known fields and trims text', () => {
    expect(parseSettingsPatch({ mode: 'approval', senderName: '  Jordan  ', bookingUrl: 'https://cal.example.com/j', attorneyReviewed: true })).toEqual({ ok: true, patch: { mode: 'approval', senderName: 'Jordan', bookingUrl: 'https://cal.example.com/j', attorneyReviewed: true } });
  });
  it('ignores fields it does not know, so a request cannot write other columns', () => {
    const r = parseSettingsPatch({ senderName: 'J', organization_id: 'other', updated_by: 'x' });
    expect(r).toEqual({ ok: true, patch: { senderName: 'J' } });
  });
  it('allows clearing a link and rejects bad ones', () => {
    expect(parseSettingsPatch({ bookingUrl: '' })).toEqual({ ok: true, patch: { bookingUrl: '' } });
    for (const bad of [{ mode: 'auto' }, { analysisRequestUrl: 'javascript:alert(1)' }, { bookingUrl: 'cal.example.com' }, { senderName: 5 }, { attorneyReviewed: 'yes' }, 'x', null]) {
      expect(parseSettingsPatch(bad).ok, JSON.stringify(bad)).toBe(false);
    }
  });
  it('truncates over-long text', () => {
    const r = parseSettingsPatch({ postalAddress: 'x'.repeat(900) });
    expect(r.ok && r.patch.postalAddress?.length).toBe(300);
  });
  it('maps every setting to a column', () => {
    for (const key of Object.keys(DEFAULT_SETTINGS)) expect(SETTING_COLUMNS[key as keyof typeof SETTING_COLUMNS]).toBeTruthy();
  });
});

describe('readinessFor', () => {
  const done = { ...DEFAULT_SETTINGS, postalAddress: '1 Main St', analysisRequestUrl: 'https://a.test/x', bookingUrl: 'https://b.test/y', smsOptInFormLive: true, stopHandlingTested: true, attorneyReviewed: true };
  it('has blockers until everything is set, with the address allowed to come from the environment', () => {
    expect(readinessFor(DEFAULT_SETTINGS).filter(i => i.blocking && !i.done)).toHaveLength(6);
    expect(readinessFor({ ...done, postalAddress: '' }, '1 Main St').filter(i => i.blocking && !i.done)).toEqual([]);
    expect(readinessFor({ ...done, postalAddress: '' }, null).find(i => i.id === 'postal-address')?.done).toBe(false);
  });
  it('is clear when everything is confirmed', () => {
    expect(readinessFor(done).filter(i => i.blocking && !i.done)).toEqual([]);
  });
});
