'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert, Sparkles, Loader2, RotateCcw } from 'lucide-react';
import { Card, cx } from '@/app/campaigns/shared';
import { Field, api, btnCls, inputCls, money, primaryBtnCls } from '@/app/seller-pipeline/ui';
import { DEFAULTS, buildFromInputs, type DefaultedField, type DraftInputs } from '@/lib/dualAnalysis/draft';
import { PATH_LABELS, type DualAnalysisRecord } from '@/lib/dualAnalysis/leadDualAnalysis';
import type { DualPath } from '@/lib/dualAnalysis/pathRecommendation';
import { SIM_COPY } from '@/lib/i18n/simCopy';

export interface QueueItem {
  id: string; address: string; state: string | null; beds: number | null; baths: number | null; price: number | null; score: number | null; regulation: string | null;
  record: DualAnalysisRecord; inputs: DraftInputs;
}

const FLAGS = SIM_COPY.en.flags;
const DEFAULT_LABELS: Record<DefaultedField, string> = { months: 'Sale window', ready: 'Ready to rent', setup: 'Setup cost', expenseRatio: 'Operating costs' };
const PATHS = Object.keys(PATH_LABELS) as DualPath[];
const CONF: Record<string, string> = { high: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400', medium: 'bg-primary/15 text-primary', needs_review: 'bg-amber-500/15 text-amber-700 dark:text-amber-400' };
const CONF_TEXT: Record<string, string> = SIM_COPY.en.confidence;

type NumKey = 'value' | 'months' | 'occupancy' | 'adr' | 'expenseRatio' | 'setup';

export default function ReviewPanel({ item, onConfirmed }: { item: QueueItem; onConfirmed: (id: string, path: DualPath) => void }) {
  const [inputs, setInputs] = useState<DraftInputs>(item.inputs);
  const [override, setOverride] = useState<DualPath | ''>('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState<'confirm' | 'ai' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiReview, setAiReview] = useState(item.record.aiReview ?? null);

  const dirty = useMemo(() => JSON.stringify(inputs) !== JSON.stringify(item.inputs), [inputs, item.inputs]);
  const record = useMemo(() => (dirty ? buildFromInputs(inputs) : item.record), [dirty, inputs, item.record]);
  const { sale, rental, sensitivity, recommendation: r } = record;
  const set = <K extends keyof DraftInputs>(key: K, value: DraftInputs[K]) => setInputs((p) => ({ ...p, [key]: value }));
  const notEligible = inputs.eligibility === 'not_eligible';
  const conditionMissing = inputs.eligibility === 'conditional' && !inputs.conditionNote.trim();
  const finalPath = override || r.path;
  const overrideMissing = !!override && override !== r.path && reason.trim().length < 10;
  const cases = sensitivity ? [
    [SIM_COPY.en.cases.base, sensitivity.base], [SIM_COPY.en.cases.conservative, sensitivity.conservative], [SIM_COPY.en.cases.expenseStress, sensitivity.expenseStress],
    ...(sensitivity.shortWindow !== null ? [[SIM_COPY.en.cases.shortWindow, sensitivity.shortWindow] as const] : []), [SIM_COPY.en.cases.upside, sensitivity.upside],
  ] as Array<readonly [string, number]> : [];
  const maxAbs = Math.max(1, ...cases.map(([, v]) => Math.abs(v)));

  async function confirm() {
    setBusy('confirm'); setError(null);
    try {
      await api('/api/dual-analysis/confirm', {
        method: 'POST',
        body: { leadId: item.id, ...(dirty ? { inputs } : {}), ...(override && override !== r.path ? { finalPath: override, overrideReason: reason.trim() } : {}), ...(inputs.eligibility === 'conditional' ? { conditionNote: inputs.conditionNote } : {}) },
      });
      onConfirmed(item.id, finalPath);
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  async function askAi() {
    setBusy('ai'); setError(null);
    try { setAiReview((await api<{ review: NonNullable<typeof aiReview> }>('/api/dual-analysis/review', { method: 'POST', body: { leadId: item.id } })).review); }
    catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  const num = (key: NumKey, label: string, step = 1) => (
    <Field label={label}><input className={inputCls} type="number" step={step} value={inputs[key]} onChange={(e) => set(key, Number(e.target.value))} aria-label={label} /></Field>
  );
  const check = (key: 'ready' | 'needsFastSale' | 'investorBuyer' | 'conditionalShort', label: string) => (
    <label className="flex items-center gap-2 text-xs text-foreground min-h-[28px] cursor-pointer"><input type="checkbox" className="h-4 w-4 accent-primary" checked={inputs[key]} onChange={(e) => set(key, e.target.checked)} />{label}</label>
  );

  return (
    <div className="space-y-4" data-testid="review-panel">
      <div>
        <h2 className="text-lg font-bold text-foreground">{item.address || 'Address not on record'}</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          {[item.beds != null && `${item.beds} bd`, item.baths != null && `${item.baths} ba`, item.price != null && `listed ${money(item.price)}`, item.score != null && `prospect score ${item.score}`, item.regulation && `rental rules: ${item.regulation}`].filter(Boolean).join(' · ')}
        </p>
      </div>

      <Card className={cx('p-4', r.path === 'sell_earn' ? 'border-emerald-500/40' : r.path === 'investor_exit' ? 'border-amber-500/40' : '')}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Suggested path</span>
          <span className={cx('text-[10px] font-bold px-2 py-0.5 rounded-full', CONF[r.confidence])}>{CONF_TEXT[r.confidence]}</span>
          {dirty && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">Recalculated from your edits</span>}
        </div>
        <p className="text-xl font-bold text-foreground mt-1">{PATH_LABELS[r.path]}</p>
        <p className="text-xs text-foreground/80 mt-1 leading-relaxed">{r.rationale}</p>
        {r.alternatePath && <p className="text-[11px] text-muted-foreground mt-1.5">Close second: <span className="font-semibold text-foreground">{PATH_LABELS[r.alternatePath]}</span></p>}
        {r.flags.filter((f) => FLAGS[f]).map((f) => <p key={f} className="mt-2 flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-400"><ShieldAlert size={12} className="mt-0.5 shrink-0" />{FLAGS[f]}</p>)}
      </Card>

      {item.record.draft && (
        <Card className="p-4 text-xs space-y-1.5">
          <p className="font-semibold text-foreground">Where these numbers came from</p>
          <ul className="space-y-1 text-muted-foreground">{item.record.draft.notes.map((n) => <li key={n}>• {n}</li>)}</ul>
          {item.record.draft.defaulted.length > 0 && (
            <p className="text-amber-700 dark:text-amber-400">Assumed, not known: {item.record.draft.defaulted.map((d) => `${DEFAULT_LABELS[d]} (${d === 'ready' ? 'ready' : d === 'months' ? `${DEFAULTS.months} months` : d === 'setup' ? '$0' : `${DEFAULTS.expenseRatio}%`})`).join(', ')}. Check these before you confirm.</p>
          )}
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-4 space-y-3">
          <p className="text-xs font-semibold text-foreground">Check the inputs</p>
          <fieldset>
            <legend className="text-[11px] font-medium text-muted-foreground mb-1">Short-term rental rules</legend>
            <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label="Short-term rental eligibility">
              {(['eligible', 'conditional', 'not_eligible'] as const).map((v) => (
                <button key={v} type="button" role="radio" aria-checked={inputs.eligibility === v} onClick={() => set('eligibility', v)}
                  className={cx('px-2 py-1.5 min-h-[34px] rounded-lg text-[11px] font-semibold border', inputs.eligibility === v ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground')}>
                  {v === 'eligible' ? SIM_COPY.en.eligible : v === 'conditional' ? SIM_COPY.en.conditional : SIM_COPY.en.notAllowed}
                </button>
              ))}
            </div>
          </fieldset>
          {inputs.eligibility === 'conditional' && (
            <>
              <Field label="What is the condition? (required to confirm)"><textarea className={cx(inputCls, 'h-auto py-2')} rows={2} maxLength={500} value={inputs.conditionNote} onChange={(e) => set('conditionNote', e.target.value)} placeholder="e.g. Basin cap, on the waitlist; permit needed" /></Field>
              {check('conditionalShort', 'The condition can clearly be met on a short timeline')}
            </>
          )}
          <div className="grid grid-cols-2 gap-2">
            {num('value', 'Sale value ($)', 5000)}
            {num('months', 'Sale window (months)')}
            <div className={cx('contents', notEligible && 'opacity-40 pointer-events-none')}>
              {num('occupancy', 'Occupancy (%)')}
              {num('adr', 'Average daily rate ($)', 5)}
              {num('expenseRatio', 'Operating costs (% of revenue)')}
              {num('setup', 'Setup cost ($)', 250)}
            </div>
          </div>
          <div className="grid gap-x-3">
            {check('ready', 'Ready to rent')}
            {check('needsFastSale', 'Owner needs the fastest sale')}
            {check('investorBuyer', 'Open to an investor buyer')}
          </div>
          <Field label="Net income, last 12 months of operation ($), if there is a record">
            <input className={inputCls} type="number" value={inputs.trailingNet12m ?? ''} placeholder="none" onChange={(e) => set('trailingNet12m', e.target.value === '' ? null : Number(e.target.value))} aria-label="Trailing 12-month net income" />
          </Field>
          {dirty && <button type="button" className={cx(btnCls, 'w-full')} onClick={() => setInputs(item.inputs)}><RotateCcw size={13} /> Undo my edits</button>}
        </Card>

        <div className="space-y-4">
          <Card className="p-4 text-xs space-y-1">
            <p className="font-semibold text-foreground mb-1">Sale</p>
            <Row k="Value range" v={`${money(sale.valueLow)} to ${money(sale.valueHigh)}`} />
            <Row k="Typical selling costs" v={money(-sale.sellingCosts)} />
            <Row k="Net proceeds" v={money(sale.netProceeds)} strong />
          </Card>
          <Card className="p-4 text-xs space-y-1">
            <p className="font-semibold text-foreground mb-1">Temporary rental ({inputs.months} {inputs.months === 1 ? 'month' : 'months'})</p>
            {notEligible ? <p className="text-muted-foreground">Not eligible, so no rental income is projected.</p> : (
              <>
                <Row k="Projected gross" v={money(rental.grossRevenue ?? 0)} />
                <Row k="Operating costs" v={money(-(rental.operatingCosts ?? 0))} />
                <Row k="Net temporary income" v={money(rental.netIncome ?? 0)} strong />
              </>
            )}
          </Card>
          {!notEligible && cases.length > 0 && (
            <Card className="p-4">
              <p className="text-xs font-semibold text-foreground mb-2">How much the rental number moves</p>
              <ul className="space-y-1.5">
                {cases.map(([name, v]) => (
                  <li key={name} className="grid grid-cols-[minmax(0,8rem)_1fr_4.5rem] items-center gap-2 text-[11px]">
                    <span className="text-muted-foreground truncate">{name}</span>
                    <span className="h-2 rounded-full bg-muted overflow-hidden"><span className={cx('block h-full rounded-full', v <= 0 ? 'bg-red-500' : 'bg-primary')} style={{ width: `${Math.max(3, (Math.abs(v) / maxAbs) * 100)}%` }} /></span>
                    <span className={cx('font-mono tabular-nums text-right', v <= 0 ? 'text-red-600' : 'text-foreground')}>{money(v)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>

      <Card className="p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-foreground flex items-center gap-1.5"><Sparkles size={13} className="text-primary" /> AI second opinion (Anthropic)</p>
          <button type="button" className={btnCls} onClick={askAi} disabled={busy !== null || dirty} title={dirty ? 'The opinion reads the saved draft. Undo your edits, or confirm first.' : undefined}>
            {busy === 'ai' ? <Loader2 size={13} className="animate-spin" /> : null}{aiReview ? 'Ask again' : 'Ask for a second opinion'}
          </button>
        </div>
        {dirty && <p className="text-[11px] text-muted-foreground">You have edited the numbers, so an opinion on the saved draft would be out of date.</p>}
        {aiReview && !dirty && (
          <div className="text-xs space-y-1.5" data-testid="ai-review">
            <p><span className="font-semibold capitalize">{aiReview.verdict}</span>: {aiReview.summary}</p>
            {aiReview.issues.map((i) => <p key={i.topic + i.note} className="text-muted-foreground">• <span className="font-medium text-foreground">{i.topic}</span> ({i.severity}): {i.note}</p>)}
            {aiReview.suggestedPath && <p className="text-amber-700 dark:text-amber-400">It suggests {PATH_LABELS[aiReview.suggestedPath]} instead. That is advice only: you decide.</p>}
          </div>
        )}
      </Card>

      <Card className="p-4 space-y-3">
        <Field label="Confirm a different path than suggested (optional)">
          <select className={inputCls} value={override} onChange={(e) => setOverride(e.target.value as DualPath | '')} aria-label="Different path">
            <option value="">Keep the suggestion: {PATH_LABELS[r.path]}</option>
            {PATHS.filter((p) => p !== r.path).map((p) => <option key={p} value={p}>{PATH_LABELS[p]}</option>)}
          </select>
        </Field>
        {override && override !== r.path && (
          <Field label="Why? (at least 10 characters, saved with the analysis)"><textarea className={cx(inputCls, 'h-auto py-2')} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
        )}
        {error && <p className="text-xs text-red-600" role="alert">{error}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={primaryBtnCls} onClick={confirm} disabled={busy !== null || conditionMissing || overrideMissing}>
            {busy === 'confirm' ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}Confirm {PATH_LABELS[finalPath]}
          </button>
          <p className="text-[11px] text-muted-foreground max-w-md">Confirming records your name and the time. Numbers are only quoted to an owner after this step.</p>
        </div>
        {conditionMissing && <p className="text-[11px] text-amber-700 dark:text-amber-400">Add the condition above before you can confirm a conditional analysis.</p>}
      </Card>
    </div>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return <div className={cx('flex justify-between gap-2', strong && 'border-t border-border pt-1')}><span className={strong ? 'font-semibold text-foreground' : 'text-muted-foreground'}>{k}</span><span className={cx('font-mono tabular-nums text-right', strong ? 'font-bold text-foreground' : 'text-foreground')}>{v}</span></div>;
}
