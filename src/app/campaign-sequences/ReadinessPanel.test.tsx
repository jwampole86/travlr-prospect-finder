import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import ReadinessPanel from './ReadinessPanel';

const preflight = {
  env: { resendKey: true, sender: true, webhook: false, cron: true, twilio: false, siteUrl: 'https://avyropro.ai' },
  audience: { emailable_now: 1, emailable_new_leads: 1, sms_consented: 0 },
  sent24h: { email: 12, sms: 0 }, caps: { email: 100, sms: 50 },
};
const render = (over: Partial<Parameters<typeof ReadinessPanel>[0]> = {}) => renderToStaticMarkup(
  <ReadinessPanel preflight={preflight} policy="verified_owners" dailyEmailCap={100} dailySmsCap={50} onChange={() => {}} canSend pendingEmails={3} onSent={() => {}} onError={() => {}} disabled={false} {...over} />,
);

describe('ReadinessPanel', () => {
  it('shows what is configured, what is missing and how to fix it, and the 24h usage against the caps', () => {
    const html = render();
    for (const t of ['RESEND_WEBHOOK_SECRET', 'Texts stay unavailable until Twilio is configured.', '12 of 100', '0 of 50', 'https://avyropro.ai']) expect(html).toContain(t);
    expect(html).not.toContain('Add RESEND_API_KEY');
  });

  it('shows the audience counts, and warns about residents only when that policy is chosen', () => {
    expect(render()).toContain('Can be emailed now');
    expect(render()).not.toContain('are not the owner');
    expect(render({ policy: 'current_residents' })).toContain('are not the owner');
  });

  it('keeps bulk approval off until the checklist is done and something is queued', () => {
    expect(render({ canSend: false })).toContain('Finish the launch checklist');
    expect(render({ canSend: false })).toMatch(/disabled=""[^>]*>[^<]*(<[^>]*>)*Approve and send next 25/);
    expect(render({ pendingEmails: 0 })).toMatch(/disabled=""/);
  });

  it('still renders when the readiness data could not be loaded', () => {
    const html = render({ preflight: null });
    expect(html).toContain('could not be loaded');
    expect(html).toContain('Send me a test');
  });
});
