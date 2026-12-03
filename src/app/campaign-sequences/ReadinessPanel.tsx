'use client';

import React, { useState } from 'react';
import { CheckCircle2, Loader2, Mail, Rocket, XCircle } from 'lucide-react';
import { Card, cx } from '@/app/campaigns/shared';
import { Field, api, btnCls, inputCls } from '@/app/seller-pipeline/ui';
import { AUDIENCE_POLICY_LABELS, type AudiencePolicy } from '@/lib/dualAnalysis/campaignAudience';
import { CAMPAIGN_STEPS } from '@/lib/dualAnalysis/launchCampaign';
import type { Preflight, BatchResult } from '@/lib/dualAnalysis/campaignService';

type PreflightData = Pick<Preflight, 'env' | 'audience' | 'sent24h' | 'caps'>;

const ENV_ROWS: Array<{ key: 'resendKey' | 'sender' | 'webhook' | 'cron' | 'twilio'; label: string; missing: string }> = [
  { key: 'resendKey', label: 'Email provider key', missing: 'Add RESEND_API_KEY in Vercel. Without it nothing can be emailed.' },
  { key: 'sender', label: 'Sender address', missing: 'Add RESEND_FROM_EMAIL_HOMES in Vercel.' },
  { key: 'webhook', label: 'Open, click and bounce tracking', missing: 'Add RESEND_WEBHOOK_SECRET so opens and clicks are recorded.' },
  { key: 'cron', label: 'Scheduled queueing', missing: 'Add CRON_SECRET so the 15-minute scheduler can run.' },
  { key: 'twilio', label: 'Text messaging', missing: 'Texts stay unavailable until Twilio is configured.' },
];
const AUDIENCE_ROWS: Array<[string, string]> = [
  ['emailable_now', 'Can be emailed now (under the policy below)'],
  ['emailable_new_leads', 'Of those, new and not yet contacted'],
  ['owner_email', 'Have an owner email on file'],
  ['skip_trace_email_verified_owner', 'Have a skip-traced email and a verified owner'],
  ['skip_trace_email_current_resident', 'Have a skip-traced email for a current resident'],
  ['confirmed_analyses', 'Have a confirmed dual-path analysis'],
  ['drafts_awaiting_review', 'Drafts waiting on the review screen'],
  ['unsubscribed', 'Unsubscribed (never contacted)'],
  ['sms_consented', 'Have recorded permission for texts'],
];
const EMAIL_STEPS = CAMPAIGN_STEPS.filter((s) => s.channel === 'email' && s.sequence !== 'seq3' && s.enabledAtLaunch);

interface Props {
  preflight: PreflightData | null;
  policy: AudiencePolicy;
  dailyEmailCap: number;
  dailySmsCap: number;
  onChange: (patch: { audiencePolicy?: AudiencePolicy; dailyEmailCap?: number; dailySmsCap?: number }) => void;
  canSend: boolean;
  pendingEmails: number;
  onSent: (message: string) => void;
  onError: (message: string, blockers?: string[]) => void;
  disabled: boolean;
}

export default function ReadinessPanel({ preflight, policy, dailyEmailCap, dailySmsCap, onChange, canSend, pendingEmails, onSent, onError, disabled }: Props) {
  const [stepId, setStepId] = useState(EMAIL_STEPS[0]?.id ?? '');
  const [variant, setVariant] = useState<'A' | 'B' | 'C'>('A');
  const [batch, setBatch] = useState(25);
  const [working, setWorking] = useState<'test' | 'batch' | null>(null);
  const step = CAMPAIGN_STEPS.find((s) => s.id === stepId);
  const variants = (['A', 'B', 'C'] as const).filter((v) => step?.variants[v]);

  async function sendTest() {
    setWorking('test');
    try {
      const r = await api<{ sentTo: string; subject: string }>('/api/dual-analysis/campaign/test-send', { method: 'POST', body: { stepId, variant } });
      onSent(`Test sent to ${r.sentTo}: “${r.subject}”. Check the sender, the footer and the unsubscribe link in your inbox.`);
    } catch (e) { onError((e as Error).message, (e as Error & { errors?: string[] }).errors); } finally { setWorking(null); }
  }

  async function approveBatch() {
    if (!window.confirm(`Send the next ${batch} queued emails now? Each one is checked again first, and the batch stops if the checklist, the scheduler or the daily cap blocks sending.`)) return;
    setWorking('batch');
    try {
      const r = await api<BatchResult>('/api/dual-analysis/campaign/messages', { method: 'POST', body: { action: 'approve_batch', limit: batch, channel: 'email' } });
      onSent(`Sent ${r.sent} of ${r.attempted} email${r.attempted === 1 ? '' : 's'}${r.skipped ? `, ${r.skipped} skipped` : ''}${r.failed ? `, ${r.failed} failed` : ''}.${r.stoppedBecause ? ` Stopped: ${r.stoppedBecause}` : ''}`);
    } catch (e) { onError((e as Error).message, (e as Error & { blockers?: string[] }).blockers); } finally { setWorking(null); }
  }

  return (
    <Card className="p-5 space-y-4 lg:col-span-2">
      <p className="text-sm font-semibold flex items-center gap-2"><Rocket size={16} className="text-primary" /> Launch readiness</p>
      {!preflight ? <p className="text-xs text-muted-foreground">Readiness details could not be loaded. Reload the page to try again.</p> : (
        <div className="grid md:grid-cols-3 gap-5">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1.5">Configuration</p>
            <ul className="space-y-1.5">
              {ENV_ROWS.map((r) => (
                <li key={r.key} className="flex items-start gap-2 text-xs">
                  {preflight.env[r.key] ? <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" /> : <XCircle size={14} className="mt-0.5 shrink-0 text-red-600" />}
                  <span>{r.label}{!preflight.env[r.key] && <span className="block text-muted-foreground">{r.missing}</span>}</span>
                </li>
              ))}
              <li className="text-xs text-muted-foreground">Links in emails point to {preflight.env.siteUrl}</li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1.5">Who can be reached</p>
            {preflight.audience ? (
              <dl className="space-y-1">
                {AUDIENCE_ROWS.map(([k, label]) => (
                  <div key={k} className="flex justify-between gap-3 text-xs"><dt className="text-muted-foreground">{label}</dt><dd className={cx('font-semibold tabular-nums', k === 'emailable_now' && 'text-foreground')}>{(preflight.audience?.[k] ?? 0).toLocaleString()}</dd></div>
                ))}
              </dl>
            ) : <p className="text-xs text-muted-foreground">Audience counts are unavailable right now.</p>}
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1.5">Sent in the last 24 hours</p>
            <dl className="space-y-1 text-xs">
              <div className="flex justify-between"><dt className="text-muted-foreground">Emails</dt><dd className="font-semibold tabular-nums">{preflight.sent24h.email} of {preflight.caps.email}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Texts</dt><dd className="font-semibold tabular-nums">{preflight.sent24h.sms} of {preflight.caps.sms}</dd></div>
            </dl>
            <p className="mt-2 text-[11px] text-muted-foreground">Start low and raise the cap each week while bounces and complaints stay near zero. A new sending domain that jumps to high volume is likely to land in spam.</p>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-4 border-t border-border pt-4">
        <div className="md:col-span-2 space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Who gets enrolled</p>
          {(Object.keys(AUDIENCE_POLICY_LABELS) as AudiencePolicy[]).map((p) => (
            <label key={p} className="flex items-start gap-2 text-xs cursor-pointer">
              <input type="radio" name="audience-policy" className="mt-0.5 h-4 w-4 accent-primary" checked={policy === p} onChange={() => onChange({ audiencePolicy: p })} />
              <span>{AUDIENCE_POLICY_LABELS[p]}</span>
            </label>
          ))}
          {policy === 'current_residents' && (
            <p className="text-[11px] text-amber-700 dark:text-amber-400 rounded-lg bg-amber-500/10 px-3 py-2">
              Skip-traced emails often belong to a tenant or a former resident, and the messages say “your property”. Use this only if you accept that some recipients are not the owner. Previous residents and low-confidence matches are never used. Save the settings to apply this.
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 content-start">
          <Field label="Emails per 24h"><input type="number" min={0} max={10000} className={inputCls} value={dailyEmailCap} onChange={(e) => onChange({ dailyEmailCap: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} aria-label="Daily email cap" /></Field>
          <Field label="Texts per 24h"><input type="number" min={0} max={10000} className={inputCls} value={dailySmsCap} onChange={(e) => onChange({ dailySmsCap: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} aria-label="Daily text cap" /></Field>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 border-t border-border pt-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Send yourself a test</p>
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Email" className="w-60">
              <select className={inputCls} value={stepId} onChange={(e) => { setStepId(e.target.value); setVariant('A'); }} aria-label="Test email step">
                {EMAIL_STEPS.map((s) => <option key={s.id} value={s.id}>{s.nameKey}</option>)}
              </select>
            </Field>
            <Field label="Variant" className="w-20"><select className={inputCls} value={variant} onChange={(e) => setVariant(e.target.value as 'A' | 'B' | 'C')} aria-label="Test variant">{variants.map((v) => <option key={v} value={v}>{v}</option>)}</select></Field>
            <button type="button" className={btnCls} onClick={sendTest} disabled={disabled || working !== null || !stepId}>{working === 'test' ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}Send me a test</button>
          </div>
          <p className="text-[11px] text-muted-foreground">Goes only to your own sign-in email, with an invented sample property. Open it to check the sender, the footer and that the unsubscribe link works.</p>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Approve in bulk</p>
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Next" className="w-24"><select className={inputCls} value={batch} onChange={(e) => setBatch(Number(e.target.value))} aria-label="Batch size">{[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}</select></Field>
            <button type="button" className={btnCls} onClick={approveBatch} disabled={disabled || working !== null || !canSend || pendingEmails === 0}>{working === 'batch' ? <Loader2 size={14} className="animate-spin" /> : null}Approve and send next {batch}</button>
          </div>
          <p className="text-[11px] text-muted-foreground">{!canSend ? 'Finish the launch checklist and turn the scheduler on to send.' : `${pendingEmails} message${pendingEmails === 1 ? '' : 's'} waiting. Review a few first, then send in batches.`}</p>
        </div>
      </div>
    </Card>
  );
}
