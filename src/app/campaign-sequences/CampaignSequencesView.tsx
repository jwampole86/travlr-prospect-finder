'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Circle, Loader2, Play, Send, UserPlus, XCircle } from 'lucide-react';
import { Card, cx } from '@/app/campaigns/shared';
import { Field, api, btnCls, inputCls, primaryBtnCls } from '@/app/seller-pipeline/ui';
import type { CampaignSettings } from '@/lib/dualAnalysis/campaignSettings';
import type { ReadinessItem } from '@/lib/dualAnalysis/launchCampaign';
import type { Preflight } from '@/lib/dualAnalysis/campaignService';
import ReadinessPanel from './ReadinessPanel';

type Status = 'pending_approval' | 'blocked' | 'sent' | 'failed' | 'skipped';
export interface Message {
  id: string; lead_id: string; step_id: string; variant: string; channel: 'email' | 'sms'; campaign_name: string; status: Status; subject: string | null; body: string | null;
  reasons: string[]; due_at: string; decided_by: string | null; decided_at: string | null; sent_at: string | null; address: string;
}
interface SettingsResponse { settings: CampaignSettings; checklist: ReadinessItem[]; blockers: string[]; postalAddressFromEnv: boolean; preflight: Preflight | null }
interface MessagesResponse { items: Message[]; counts: Record<Status, number>; activeEnrollments: number }

const TABS: Array<{ id: Status; label: string }> = [
  { id: 'pending_approval', label: 'Waiting for approval' }, { id: 'blocked', label: 'Blocked' }, { id: 'sent', label: 'Sent' }, { id: 'failed', label: 'Failed' }, { id: 'skipped', label: 'Skipped' },
];
const CONFIRMS: Array<{ key: 'smsOptInFormLive' | 'stopHandlingTested' | 'attorneyReviewed' | 'utmLinksChecked'; label: string }> = [
  { key: 'smsOptInFormLive', label: 'The SMS opt-in checkbox is live, unchecked by default, and separate from email consent' },
  { key: 'stopHandlingTested', label: 'STOP, UNSUBSCRIBE, CANCEL, END and QUIT were tested end to end' },
  { key: 'attorneyReviewed', label: 'An attorney or compliance advisor reviewed the opt-in wording and the text flow' },
  { key: 'utmLinksChecked', label: 'The UTM-tagged links were opened and checked in analytics (recommended)' },
];

export default function CampaignSequencesView() {
  const [cfg, setCfg] = useState<SettingsResponse | null>(null);
  const [form, setForm] = useState<CampaignSettings | null>(null);
  const [data, setData] = useState<MessagesResponse | null>(null);
  const [tab, setTab] = useState<Status>('pending_approval');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [blockers, setBlockers] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [seq, setSeq] = useState<'seq1' | 'seq2'>('seq1');
  const [pickCount, setPickCount] = useState(25);
  const [pickState, setPickState] = useState('');

  const loadSettings = useCallback(async () => {
    try { const r = await api<SettingsResponse>('/api/dual-analysis/campaign/settings'); setCfg(r); setForm(r.settings); } catch (e) { setError((e as Error).message); }
  }, []);
  const loadMessages = useCallback(async (status: Status) => {
    try { setData(await api<MessagesResponse>(`/api/dual-analysis/campaign/messages?status=${status}&limit=50`)); } catch (e) { setError((e as Error).message); }
  }, []);
  useEffect(() => { loadSettings(); }, [loadSettings]);
  useEffect(() => { loadMessages(tab); }, [tab, loadMessages]);

  async function saveSettings() {
    if (!form) return;
    setBusy('save'); setError(null); setNotice(null);
    try {
      const r = await api<SettingsResponse>('/api/dual-analysis/campaign/settings', { method: 'PUT', body: form });
      setCfg(r); setForm(r.settings); setNotice('Settings saved.');
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  async function enroll() {
    setBusy('enroll'); setError(null); setNotice(null);
    try {
      const r = await api<{ enrolled: number; alreadyEnrolled: number; skipped: Array<{ reason: string }>; note?: string }>('/api/dual-analysis/campaign/enroll', { method: 'POST', body: { sequence: seq, pick: { limit: pickCount, ...(/^[A-Za-z]{2}$/.test(pickState) ? { state: pickState } : {}) } } });
      setNotice(r.note ?? `Enrolled ${r.enrolled} lead${r.enrolled === 1 ? '' : 's'} in ${seq === 'seq1' ? 'sequence 1' : 'sequence 2'}.${r.skipped.length ? ` Skipped ${r.skipped.length}.` : ''} Nothing is sent: messages are queued for your approval.`);
      await loadMessages(tab);
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  async function runNow() {
    setBusy('run'); setError(null); setNotice(null);
    try {
      const r = await api<{ mode: string; queued: number; blocked: number; waiting: number; stopped: number; completed: number; waitingOnSettings: number }>('/api/dual-analysis/campaign/run', { method: 'POST', body: {} });
      setNotice(r.mode === 'off' ? 'The scheduler is off, so nothing was queued.' : `Queued ${r.queued} for approval, blocked ${r.blocked}, waiting ${r.waiting}${r.waitingOnSettings ? ` (${r.waitingOnSettings} waiting on settings above)` : ''}, stopped ${r.stopped} sequence${r.stopped === 1 ? '' : 's'}.`);
      await loadMessages(tab);
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  async function act(m: Message, action: 'approve' | 'skip') {
    setBusy(m.id); setError(null); setBlockers([]); setNotice(null);
    try {
      await api('/api/dual-analysis/campaign/messages', { method: 'POST', body: { id: m.id, action } });
      setNotice(action === 'approve' ? `Sent: ${m.campaign_name}.` : 'Skipped.');
    } catch (e) { setError((e as Error).message); setBlockers((e as Error & { blockers?: string[] }).blockers ?? []); } finally { setBusy(null); await loadMessages(tab); }
  }

  async function stopLead(m: Message, event: 'replied' | 'call_booked') {
    setBusy(m.id); setError(null);
    try { await api('/api/dual-analysis/campaign/stop', { method: 'POST', body: { leadId: m.lead_id, event } }); setNotice('Sequence stopped for this lead.'); } catch (e) { setError((e as Error).message); } finally { setBusy(null); await loadMessages(tab); }
  }

  const modeOn = form?.mode === 'approval';
  const blocked = (cfg?.blockers.length ?? 0) > 0;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5">
      <Card className="p-5 sm:p-6 bg-gradient-to-br from-primary/10 via-card to-card">
        <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2"><Send size={22} className="text-primary" /> Launch sequences</h1>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-3xl">
          The scheduler works out which email and text in the launch sequences is due for each enrolled lead and puts it in the queue below. A person approves each message before it goes out, and sending stays blocked until the launch checklist is complete. Replies, unsubscribes and STOP end a sequence and cancel what was waiting.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className={cx('rounded-full px-2.5 py-1 font-semibold', modeOn ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-muted text-muted-foreground')}>{modeOn ? 'Scheduler on: queueing for approval' : 'Scheduler off'}</span>
          <span className={cx('rounded-full px-2.5 py-1 font-semibold', blocked ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400' : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400')}>{blocked ? `Sending blocked: ${cfg?.blockers.length} item${cfg?.blockers.length === 1 ? '' : 's'} to finish` : 'Checklist complete: approving sends'}</span>
          {data && <span className="rounded-full bg-muted px-2.5 py-1 font-semibold text-muted-foreground">{data.activeEnrollments} active enrollment{data.activeEnrollments === 1 ? '' : 's'}</span>}
        </div>
        {notice && <p className="mt-3 text-xs text-emerald-700 dark:text-emerald-400" role="status">{notice}</p>}
        {error && <p className="mt-3 text-xs text-red-600" role="alert">{error}</p>}
        {blockers.length > 0 && <ul className="mt-1 text-xs text-amber-700 dark:text-amber-400 list-disc pl-5">{blockers.map((b) => <li key={b}>{b}</li>)}</ul>}
      </Card>

      {form && cfg && (
        <div className="grid lg:grid-cols-2 gap-5">
          <ReadinessPanel
            preflight={cfg.preflight}
            policy={form.audiencePolicy} dailyEmailCap={form.dailyEmailCap} dailySmsCap={form.dailySmsCap}
            onChange={(patch) => setForm({ ...form, ...patch })}
            canSend={modeOn && !blocked} pendingEmails={data?.counts.pending_approval ?? 0}
            onSent={(m) => { setError(null); setBlockers([]); setNotice(m); loadSettings(); loadMessages(tab); }}
            onError={(m, b) => { setNotice(null); setError(m); setBlockers(b ?? []); }}
            disabled={busy !== null}
          />
          <Card className="p-5 space-y-3">
            <p className="text-sm font-semibold">Settings</p>
            <div className="flex gap-2" role="radiogroup" aria-label="Scheduler mode">
              {(['off', 'approval'] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={form.mode === m} onClick={() => setForm({ ...form, mode: m })}
                  className={cx('flex-1 rounded-xl border px-3 py-2 text-sm font-medium min-h-[40px]', form.mode === m ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground')}>
                  {m === 'off' ? 'Off' : 'Queue for approval'}
                </button>
              ))}
            </div>
            <Field label="Sender name (the person the message is signed by)"><input className={inputCls} value={form.senderName} onChange={(e) => setForm({ ...form, senderName: e.target.value })} placeholder="e.g. Jordan" /></Field>
            <Field label="Analysis request link (the button in sequence 1)"><input className={inputCls} value={form.analysisRequestUrl} onChange={(e) => setForm({ ...form, analysisRequestUrl: e.target.value })} placeholder="https://…" /></Field>
            <Field label="Booking link (calls and walkthroughs)"><input className={inputCls} value={form.bookingUrl} onChange={(e) => setForm({ ...form, bookingUrl: e.target.value })} placeholder="https://…" /></Field>
            <Field label="Physical postal address (required in every email)">
              <input className={inputCls} value={form.postalAddress} onChange={(e) => setForm({ ...form, postalAddress: e.target.value })} placeholder={cfg.postalAddressFromEnv ? 'Using COMPANY_POSTAL_ADDRESS from the environment' : '123 Main St, Denver, CO 80202'} />
            </Field>
            <div className="space-y-1.5 pt-1">
              <p className="text-xs font-medium text-muted-foreground">Confirm each item once it is true</p>
              {CONFIRMS.map((c) => (
                <label key={c.key} className="flex items-start gap-2 text-xs text-foreground cursor-pointer"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-primary" checked={form[c.key]} onChange={(e) => setForm({ ...form, [c.key]: e.target.checked })} />{c.label}</label>
              ))}
            </div>
            <button type="button" className={primaryBtnCls} onClick={saveSettings} disabled={busy !== null}>{busy === 'save' ? <Loader2 size={14} className="animate-spin" /> : null}Save settings</button>
          </Card>

          <div className="space-y-5">
            <Card className="p-5">
              <p className="text-sm font-semibold mb-2">Launch checklist</p>
              <ul className="space-y-1.5">
                {cfg.checklist.map((i) => (
                  <li key={i.id} className="flex items-start gap-2 text-xs">
                    {i.done ? <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" /> : i.blocking ? <XCircle size={14} className="mt-0.5 shrink-0 text-red-600" /> : <Circle size={14} className="mt-0.5 shrink-0 text-muted-foreground" />}
                    <span className={i.done ? 'text-muted-foreground' : 'text-foreground'}>{i.label}{!i.blocking && !i.done ? ' (recommended)' : ''}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] text-muted-foreground">Texts also need recorded permission for “Dual-path analysis emails and texts” on the lead (Seller &amp; owner services). A lead without it is blocked from texts, never texted.</p>
            </Card>

            <Card className="p-5 space-y-3">
              <p className="text-sm font-semibold">Enroll leads</p>
              <div className="flex flex-wrap items-end gap-2">
                <Field label="Sequence" className="w-56">
                  <select className={inputCls} value={seq} onChange={(e) => setSeq(e.target.value as 'seq1' | 'seq2')} aria-label="Sequence">
                    <option value="seq1">1: Initial outreach (new leads)</option>
                    <option value="seq2">2: Analysis delivery (confirmed leads)</option>
                  </select>
                </Field>
                <Field label="How many" className="w-24"><select className={inputCls} value={pickCount} onChange={(e) => setPickCount(Number(e.target.value))} aria-label="How many leads">{[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}</select></Field>
                <Field label="State" className="w-20"><input className={inputCls} value={pickState} maxLength={2} placeholder="All" onChange={(e) => setPickState(e.target.value.toUpperCase())} aria-label="State" /></Field>
                <button type="button" className={btnCls} onClick={enroll} disabled={busy !== null}>{busy === 'enroll' ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}Enroll top leads</button>
              </div>
              <p className="text-[11px] text-muted-foreground">Picks the highest-scoring leads that can be emailed under the audience policy above and have not unsubscribed. Enrolling sends nothing. Agent outreach (sequence 3) is sent from the Partners tab.</p>
              <button type="button" className={btnCls} onClick={runNow} disabled={busy !== null || !modeOn} title={!modeOn ? 'Turn the scheduler on first' : undefined}>{busy === 'run' ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}Run the scheduler now</button>
            </Card>
          </div>
        </div>
      )}

      <div>
        <div className="flex flex-wrap gap-2 mb-3" role="tablist" aria-label="Message status">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
              className={cx('px-3.5 py-2 min-h-[40px] rounded-full text-xs font-semibold border', tab === t.id ? 'bg-foreground text-background border-foreground' : 'bg-card text-muted-foreground border-border hover:text-foreground hover:bg-muted')}>
              {t.label} <span className="opacity-60">{data?.counts[t.id] ?? 0}</span>
            </button>
          ))}
        </div>
        {data === null ? <p className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Loading…</p> : data.items.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted-foreground">{tab === 'pending_approval' ? 'Nothing is waiting. Enroll leads and run the scheduler to fill the queue.' : 'Nothing here.'}</Card>
        ) : (
          <div className="space-y-3" data-testid="message-list">{data.items.map((m) => <MessageCard key={m.id} m={m} busy={busy === m.id} anyBusy={busy !== null} onAct={act} onStop={stopLead} />)}</div>
        )}
      </div>
    </div>
  );
}

export function MessageCard({ m, busy, anyBusy, onAct, onStop }: { m: Message; busy: boolean; anyBusy: boolean; onAct: (m: Message, a: 'approve' | 'skip') => void; onStop: (m: Message, e: 'replied' | 'call_booked') => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="rounded-full bg-primary/10 text-primary px-2 py-0.5 font-bold uppercase">{m.channel}</span>
        <span className="font-mono text-muted-foreground">{m.campaign_name}</span>
        <span className="text-muted-foreground">{m.address || 'Address not on record'}</span>
      </div>
      {m.subject && <p className="mt-2 text-sm font-semibold text-foreground">{m.subject}</p>}
      {m.body && (
        <>
          <p className={cx('mt-1 text-xs text-muted-foreground whitespace-pre-wrap', !open && 'line-clamp-3')}>{m.body}</p>
          <button type="button" className="mt-1 text-[11px] text-primary hover:underline" onClick={() => setOpen((v) => !v)}>{open ? 'Show less' : 'Show the whole message'}</button>
        </>
      )}
      {m.reasons.length > 0 && <p className="mt-2 flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-400"><AlertTriangle size={12} className="mt-0.5 shrink-0" />{m.reasons.join(' ')}</p>}
      {m.status === 'pending_approval' && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" className={primaryBtnCls} disabled={anyBusy} onClick={() => onAct(m, 'approve')}>{busy ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}Approve and send</button>
          <button type="button" className={btnCls} disabled={anyBusy} onClick={() => onAct(m, 'skip')}>Skip</button>
          <span className="mx-1 text-muted-foreground text-xs">or stop this lead:</span>
          <button type="button" className={btnCls} disabled={anyBusy} onClick={() => onStop(m, 'replied')}>They replied</button>
          <button type="button" className={btnCls} disabled={anyBusy} onClick={() => onStop(m, 'call_booked')}>Call booked</button>
        </div>
      )}
      {m.decided_by && m.status !== 'pending_approval' && <p className="mt-2 text-[11px] text-muted-foreground">{m.status === 'sent' ? 'Approved and sent' : 'Handled'} by {m.decided_by}{m.decided_at ? ` on ${new Date(m.decided_at).toLocaleString()}` : ''}.</p>}
    </Card>
  );
}
