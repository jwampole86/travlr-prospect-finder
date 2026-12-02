'use client';

import { useMemo, useState } from 'react';
import { Scale, Home, KeyRound, ShieldAlert, RotateCcw } from 'lucide-react';
import { buildDualAnalysis, type DualAnalysisRecord } from '@/lib/dualAnalysis/leadDualAnalysis';
import { useLang } from '@/contexts/LanguageContext';
import { PATH_NAMES, dualLang } from '@/lib/i18n/dualCopy';
import type { DualPath, Eligibility } from '@/lib/dualAnalysis/pathRecommendation';

// An interactive simulation that runs the real dual-analysis engine in the browser on made-up numbers, so a visitor can move the assumptions and
// watch the sale net, the temporary rental net, the sensitivity cases and the recommended path change. Nothing here is a real property.

export interface SimState {
  eligibility: Eligibility;
  value: number;          // estimated value midpoint
  months: number;         // expected sale window
  occupancy: number;      // percent
  adr: number;
  expenseRatio: number;   // percent
  setup: number;          // one-time furnishing and setup cost
  ready: boolean;
  needsFastSale: boolean;
  investorBuyer: boolean;
  history: boolean;       // 12 months of reported positive income
}

export const DEFAULT_STATE: SimState = {
  eligibility: 'eligible', value: 820_000, months: 4, occupancy: 62, adr: 285, expenseRatio: 44, setup: 0, ready: true, needsFastSale: false, investorBuyer: false, history: false,
};

export const PRESETS: Array<{ id: string; label: string; state: SimState }> = [
  { id: 'sell-earn', label: 'Eligible home', state: DEFAULT_STATE },
  { id: 'hoa', label: 'HOA bans rentals', state: { ...DEFAULT_STATE, eligibility: 'not_eligible', value: 615_000 } },
  { id: 'thin', label: 'Thin margin', state: { ...DEFAULT_STATE, occupancy: 50, adr: 200, expenseRatio: 50, setup: 4_500, value: 540_000 } },
  { id: 'long', label: 'Long timeline', state: { ...DEFAULT_STATE, months: 9, value: 980_000 } },
  { id: 'operating', label: 'Already operating', state: { ...DEFAULT_STATE, history: true, investorBuyer: true, value: 1_150_000, occupancy: 71, adr: 360 } },
];

/** Runs the engine for a slider state. The sale range is the midpoint plus or minus 5 percent. */
export function simulate(s: SimState): DualAnalysisRecord {
  return buildDualAnalysis({
    sale: { valueLow: s.value * 0.95, valueHigh: s.value * 1.05 },
    path: {
      eligibility: s.eligibility,
      conditionNote: s.eligibility === 'conditional' ? 'Illustrative: a permit is pending' : undefined,
      conditionalPathIsShort: s.eligibility === 'conditional',
      rental: s.eligibility === 'not_eligible' ? null : { occupancy: s.occupancy / 100, adr: s.adr, windowDays: s.months * 30, expenseRatio: s.expenseRatio / 100, setupCost: s.setup },
      saleTimelineMonths: s.months,
      propertyReady: s.ready,
      preListingWindow: s.months > 6,
      owner: { needsUnencumberedSale: s.needsFastSale, investorBuyerPreference: s.investorBuyer },
      trailing: s.history ? { months: 12, netIncome: 24_000 } : null,
    },
  });
}

const FLAG_TEXT: Record<string, string> = {
  fragile_downside: 'The rental turns negative under a modest downside, so a person reviews it before it is sent.',
  weak_upside: 'Even the upside case earns very little, so this leans toward selling.',
  short_window_haircut: 'The window is under 60 days, so occupancy is cut by 5 points automatically.',
  rental_analysis_missing: 'The rental analysis is incomplete.',
  conditional_note_required: 'Conditional eligibility needs a note before the path can be confirmed.',
};

const PATH_STYLE: Record<DualPath, string> = {
  sell_earn: 'border-success/50 bg-success/10',
  rent_then_list: 'border-primary/50 bg-primary/10',
  sell_only: 'border-border bg-muted/50',
  investor_exit: 'border-warning/50 bg-warning-bg',
};

const CONFIDENCE: Record<string, { text: string; cls: string }> = {
  high: { text: 'High confidence', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
  medium: { text: 'Medium confidence', cls: 'bg-primary/15 text-primary' },
  needs_review: { text: 'Needs review', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
};

const usd = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;

function Slider({ id, label, value, min, max, step, format, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; format: (n: number) => string; onChange: (n: number) => void }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[11px] font-medium text-foreground">{label}</label>
        <output htmlFor={id} className="text-[11px] font-mono text-muted-foreground tabular-nums">{format(value)}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-primary h-6 cursor-pointer" />
    </div>
  );
}

function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label htmlFor={id} className="flex items-center gap-2 text-[11px] text-foreground cursor-pointer min-h-[28px]">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-primary" />
      {label}
    </label>
  );
}

export default function DualPathShowcase() {
  const { lang } = useLang();
  const PATH_LABELS = PATH_NAMES[dualLang(lang)];
  const [s, setS] = useState<SimState>(DEFAULT_STATE);
  const [preset, setPreset] = useState<string | null>('sell-earn');
  const set = <K extends keyof SimState>(key: K, value: SimState[K]) => { setS(prev => ({ ...prev, [key]: value })); setPreset(null); };
  const rec = useMemo(() => simulate(s), [s]);
  const { sale, rental, sensitivity, recommendation: r } = rec;
  const notEligible = s.eligibility === 'not_eligible';
  const cases = sensitivity ? [
    { name: 'Base case', v: sensitivity.base }, { name: 'Lower bookings and rate', v: sensitivity.conservative }, { name: 'Higher costs', v: sensitivity.expenseStress },
    ...(sensitivity.shortWindow !== null ? [{ name: 'A month shorter', v: sensitivity.shortWindow }] : []), { name: 'Upside', v: sensitivity.upside },
  ] : [];
  const maxAbs = Math.max(1, ...cases.map(c => Math.abs(c.v)));
  const conf = CONFIDENCE[r.confidence];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Example properties">
        <span className="text-[11px] font-semibold text-muted-foreground mr-1">Try an example</span>
        {PRESETS.map(p => (
          <button key={p.id} type="button" onClick={() => { setS(p.state); setPreset(p.id); }} aria-pressed={preset === p.id}
            className={`px-3 py-1.5 min-h-[32px] rounded-full text-[11px] font-semibold border transition-colors ${preset === p.id ? 'bg-foreground text-background border-foreground' : 'bg-card text-muted-foreground border-border hover:text-foreground hover:bg-muted'}`}>
            {p.label}
          </button>
        ))}
        <button type="button" onClick={() => { setS(DEFAULT_STATE); setPreset('sell-earn'); }} className="ml-auto inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground min-h-[32px]"><RotateCcw size={11} /> Reset</button>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-4">
        <div className="bg-card rounded-xl border border-border p-4 space-y-3">
          <p className="text-xs font-semibold text-foreground flex items-center gap-1.5"><Scale size={13} className="text-primary" /> Move the assumptions</p>
          <fieldset>
            <legend className="text-[11px] font-medium text-foreground mb-1">Short-term rental rules</legend>
            <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label="Short-term rental eligibility">
              {([['eligible', 'Eligible'], ['conditional', 'Conditional'], ['not_eligible', 'Not allowed']] as const).map(([v, l]) => (
                <button key={v} type="button" role="radio" aria-checked={s.eligibility === v} onClick={() => set('eligibility', v)}
                  className={`px-2 py-1.5 min-h-[34px] rounded-lg text-[11px] font-semibold border transition-colors ${s.eligibility === v ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 text-muted-foreground border-border hover:text-foreground'}`}>{l}</button>
              ))}
            </div>
          </fieldset>
          <Slider id="dp-value" label="Estimated value" value={s.value} min={400_000} max={1_500_000} step={10_000} format={usd} onChange={v => set('value', v)} />
          <Slider id="dp-months" label="Expected sale window" value={s.months} min={1} max={12} step={1} format={n => `${n} ${n === 1 ? 'month' : 'months'}`} onChange={v => set('months', v)} />
          <div className={notEligible ? 'opacity-40 pointer-events-none space-y-3' : 'space-y-3'} aria-disabled={notEligible}>
            <Slider id="dp-occ" label="Occupancy" value={s.occupancy} min={25} max={90} step={1} format={n => `${n}%`} onChange={v => set('occupancy', v)} />
            <Slider id="dp-adr" label="Average daily rate" value={s.adr} min={100} max={650} step={5} format={n => `$${n}`} onChange={v => set('adr', v)} />
            <Slider id="dp-exp" label="Operating costs" value={s.expenseRatio} min={25} max={65} step={1} format={n => `${n}% of revenue`} onChange={v => set('expenseRatio', v)} />
            <Slider id="dp-setup" label="Furnishing and setup" value={s.setup} min={0} max={8000} step={250} format={usd} onChange={v => set('setup', v)} />
          </div>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-x-3 pt-1">
            <Toggle id="dp-ready" label="Ready to rent" checked={s.ready} onChange={v => set('ready', v)} />
            <Toggle id="dp-fast" label="Owner needs the fastest sale" checked={s.needsFastSale} onChange={v => set('needsFastSale', v)} />
            <Toggle id="dp-inv" label="Open to an investor buyer" checked={s.investorBuyer} onChange={v => set('investorBuyer', v)} />
            <Toggle id="dp-hist" label="12 months of income history" checked={s.history} onChange={v => set('history', v)} />
          </div>
        </div>

        <div className="space-y-3 min-w-0" aria-live="polite">
          <div className={`rounded-xl border p-4 transition-colors ${PATH_STYLE[r.path]}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Suggested path</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${conf.cls}`}>{conf.text}</span>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-foreground mt-1">{PATH_LABELS[r.path]}</p>
            <p className="text-xs text-foreground/80 mt-1 leading-relaxed">{r.rationale}</p>
            {r.alternatePath && <p className="text-[11px] text-muted-foreground mt-1.5">Close second: <span className="font-semibold text-foreground">{PATH_LABELS[r.alternatePath]}</span></p>}
            {r.flags.filter(f => FLAG_TEXT[f]).map(f => (
              <p key={f} className="mt-2 flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-400"><ShieldAlert size={12} className="mt-0.5 shrink-0" />{FLAG_TEXT[f]}</p>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="bg-card rounded-xl border border-border p-4">
              <p className="text-xs font-semibold text-foreground flex items-center gap-1.5 mb-2"><Home size={13} className="text-primary" /> Sale</p>
              <dl className="space-y-1 text-xs">
                <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Value range</dt><dd className="font-mono tabular-nums text-foreground text-right">{usd(sale.valueLow)} to {usd(sale.valueHigh)}</dd></div>
                <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Typical selling costs</dt><dd className="font-mono tabular-nums text-foreground">{usd(-sale.sellingCosts)}</dd></div>
                <div className="flex justify-between gap-2 border-t border-border pt-1"><dt className="font-semibold text-foreground">Net proceeds</dt><dd className="font-mono tabular-nums font-bold text-foreground">{usd(sale.netProceeds)}</dd></div>
              </dl>
            </div>
            <div className="bg-card rounded-xl border border-border p-4">
              <p className="text-xs font-semibold text-foreground flex items-center gap-1.5 mb-2"><KeyRound size={13} className="text-primary" /> Temporary rental ({s.months} {s.months === 1 ? 'month' : 'months'})</p>
              {notEligible ? (
                <p className="text-xs text-muted-foreground leading-relaxed">Not eligible, so no rental income is projected. The answer is to sell.</p>
              ) : (
                <dl className="space-y-1 text-xs">
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Projected gross</dt><dd className="font-mono tabular-nums text-foreground">{usd(rental.grossRevenue ?? 0)}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Operating costs</dt><dd className="font-mono tabular-nums text-foreground">{usd(-(rental.operatingCosts ?? 0))}</dd></div>
                  <div className="flex justify-between gap-2 border-t border-border pt-1"><dt className="font-semibold text-foreground">Net temporary income</dt><dd className={`font-mono tabular-nums font-bold ${(rental.netIncome ?? 0) < 0 ? 'text-red-600' : 'text-foreground'}`}>{usd(rental.netIncome ?? 0)}</dd></div>
                </dl>
              )}
            </div>
          </div>

          {!notEligible && cases.length > 0 && (
            <div className="bg-card rounded-xl border border-border p-4">
              <p className="text-xs font-semibold text-foreground mb-2">How much the rental number moves</p>
              <ul className="space-y-1.5">
                {cases.map(c => (
                  <li key={c.name} className="grid grid-cols-[minmax(0,8.5rem)_1fr_4.5rem] items-center gap-2 text-[11px]">
                    <span className="text-muted-foreground truncate">{c.name}</span>
                    <span className="h-2 rounded-full bg-muted overflow-hidden"><span className={`block h-full rounded-full ${c.v <= 0 ? 'bg-red-500' : 'bg-primary'}`} style={{ width: `${Math.max(3, (Math.abs(c.v) / maxAbs) * 100)}%` }} /></span>
                    <span className={`font-mono tabular-nums text-right ${c.v <= 0 ? 'text-red-600' : 'text-foreground'}`}>{usd(c.v)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground text-center">A live simulation on made-up numbers. Estimates are illustrative, not offers, appraisals or guarantees. A person confirms every real recommendation.</p>
    </div>
  );
}
