'use client';

import { Scale, Home, KeyRound, ShieldAlert } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { DUAL_SECTION_COPY, PATH_NAMES, dualLang } from '@/lib/i18n/dualCopy';
import type { DualPath } from '@/lib/dualAnalysis/pathRecommendation';

const usd = (n: number) => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
const signed = (n: number) => (n === 0 ? '—' : `${n > 0 ? '+' : '−'}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`);

// Worked example: 3-bedroom home, 4-month (120-night) expected sale window.
const NIGHTS = 120;
const SELLING_COST_RATE = 0.06;
const ex1 = { value: 820000, occupancy: 0.62, adr: 285, opCosts: 9341 };
const ex1Selling = ex1.value * SELLING_COST_RATE;
const ex1Gross = ex1.occupancy * NIGHTS * ex1.adr;
const ex1Net = ex1Gross - ex1.opCosts;
const ex2Value = 615000;
const ex2Selling = ex2Value * SELLING_COST_RATE;

const net = (occupancy: number, adr: number, opCosts: number) => occupancy * NIGHTS * adr - opCosts;
const SCENARIOS = [
  { name: 'Base', occupancy: 0.62, adr: 285, opCosts: 9341 },
  { name: 'Lower occupancy', occupancy: 0.52, adr: 285, opCosts: 9341 },
  { name: 'Lower ADR', occupancy: 0.62, adr: 242, opCosts: 9341 },
  { name: 'Higher expenses', occupancy: 0.62, adr: 285, opCosts: 11200 },
  { name: 'Combined downside', occupancy: 0.52, adr: 250, opCosts: 10500 },
  { name: 'Upside', occupancy: 0.7, adr: 310, opCosts: 9000 },
];
const baseNet = net(0.62, 285, 9341);
const breakEvenOccupancy = ex1.opCosts / (NIGHTS * ex1.adr);

const PATH_ORDER: DualPath[] = ['sell_only', 'sell_earn', 'rent_then_list', 'investor_exit'];

const th = 'text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide px-3 py-2 border-b border-border';
const td = 'px-3 py-2 text-sm text-foreground border-b border-border/60';
const tdNum = `${td} text-right tabular-nums whitespace-nowrap`;

export default function DualAnalysisSection() {
  const { lang } = useLang();
  const L = dualLang(lang);
  const c = DUAL_SECTION_COPY[L];
  const names = PATH_NAMES[L];
  const list = (items: string[]) => <ul className="text-sm text-foreground list-disc pl-5 space-y-1">{items.map(x => <li key={x}>{x}</li>)}</ul>;
  const label = 'text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1';
  return (
    <section id="dual-analysis" className="max-w-5xl mx-auto px-5 sm:px-6 pb-16">
      <div className="text-center mb-8 max-w-3xl mx-auto">
        <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-3">{c.kicker}</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{c.title}</h2>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">{c.intro}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center"><Home className="w-4 h-4 text-primary" /></div>
            <h3 className="text-lg font-bold text-foreground">{c.saleTitle}</h3>
          </div>
          <p className={label}>{c.inputs}</p>
          <div className="mb-3">{list(c.saleInputs)}</div>
          <p className={label}>{c.outputs}</p>
          {list(c.saleOutputs)}
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center"><KeyRound className="w-4 h-4 text-primary" /></div>
            <h3 className="text-lg font-bold text-foreground">{c.rentalTitle}</h3>
          </div>
          <p className={label}>{c.inputs}</p>
          <div className="mb-3">{list(c.rentalInputs)}</div>
          <p className={label}>{c.outputs}</p>
          {list(c.rentalOutputs)}
        </div>
      </div>

      <div className="mt-5 bg-card border border-border rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center"><Scale className="w-4 h-4 text-primary" /></div>
          <h3 className="text-lg font-bold text-foreground">{c.pathTitle}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px]">
            <thead><tr><th className={th}>{c.pathCol}</th><th className={th}>{c.whenCol}</th></tr></thead>
            <tbody>
              {PATH_ORDER.map((p) => (
                <tr key={p}><td className={`${td} font-semibold whitespace-nowrap`}>{names[p]}</td><td className={td}>{c.pathWhen[p]}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{c.reviewed}</p>
      </div>

      <div className="mt-8 mb-3">
        <h3 className="text-xl font-bold text-foreground">{c.examplesTitle}</h3>
        <p className="text-sm text-muted-foreground mt-1">{c.examplesNote(Math.round(SELLING_COST_RATE * 100), NIGHTS / 30, NIGHTS)}</p>
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-6">
          <p className="text-sm font-semibold text-foreground">{c.ex1Title}</p>
          <p className="text-xs text-muted-foreground mb-3">{c.ex1Sub}</p>
          <table className="w-full">
            <tbody>
              <tr><td className={td}>{c.value}</td><td className={tdNum}>{usd(ex1.value)}</td></tr>
              <tr><td className={td}>{c.sellingCosts}</td><td className={tdNum}>{usd(-ex1Selling)}</td></tr>
              <tr><td className={`${td} font-semibold`}>{c.netProceeds}</td><td className={`${tdNum} font-semibold`}>{usd(ex1.value - ex1Selling)}</td></tr>
              <tr><td className={td}>{c.rentalGross(Math.round(ex1.occupancy * 100), ex1.adr)}</td><td className={tdNum}>{usd(ex1Gross)}</td></tr>
              <tr><td className={td}>{c.opCosts}</td><td className={tdNum}>{usd(-ex1.opCosts)}</td></tr>
              <tr><td className={`${td} font-semibold`}>{c.netTemporary}</td><td className={`${tdNum} font-semibold`}>{usd(ex1Net)}</td></tr>
            </tbody>
          </table>
          <p className="mt-3 text-sm text-foreground"><span className="font-semibold">{c.recommendation}</span> {c.sellEarnWord}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-6">
          <p className="text-sm font-semibold text-foreground">{c.ex2Title}</p>
          <p className="text-xs text-muted-foreground mb-3">{c.ex2Sub}</p>
          <table className="w-full">
            <tbody>
              <tr><td className={td}>{c.value}</td><td className={tdNum}>{usd(ex2Value)}</td></tr>
              <tr><td className={td}>{c.sellingCosts}</td><td className={tdNum}>{usd(-ex2Selling)}</td></tr>
              <tr><td className={`${td} font-semibold`}>{c.netProceeds}</td><td className={`${tdNum} font-semibold`}>{usd(ex2Value - ex2Selling)}</td></tr>
              <tr><td className={td}>{c.eligibility}</td><td className={tdNum}>{c.notEligibleHoa}</td></tr>
              <tr><td className={`${td} font-semibold`}>{c.netTemporaryIncome}</td><td className={`${tdNum} font-semibold`}>{usd(0)}</td></tr>
            </tbody>
          </table>
          <p className="mt-3 text-sm text-foreground"><span className="font-semibold">{c.recommendation}</span> {c.sellOnlyWord}</p>
        </div>
      </div>

      <div className="mt-5 bg-card border border-border rounded-2xl p-5 sm:p-6">
        <h3 className="text-lg font-bold text-foreground">{c.sensTitle}</h3>
        <p className="text-sm text-muted-foreground mt-1 mb-4">{c.sensIntro(Math.round(breakEvenOccupancy * 100))}</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px]">
            <thead>
              <tr>
                {c.sensCols.map((col, i) => <th key={col} className={`${th} ${i === 0 ? '' : 'text-right'}`}>{col}</th>)}
              </tr>
            </thead>
            <tbody>
              {SCENARIOS.map((sc) => {
                const n = net(sc.occupancy, sc.adr, sc.opCosts);
                return (
                  <tr key={sc.name}>
                    <td className={`${td} font-medium`}>{c.scenarios[sc.name]}</td>
                    <td className={tdNum}>{Math.round(sc.occupancy * 100)}%</td>
                    <td className={tdNum}>${sc.adr}</td>
                    <td className={tdNum}>{usd(sc.opCosts)}</td>
                    <td className={`${tdNum} font-semibold`}>{usd(n)}</td>
                    <td className={tdNum}>{sc.name === 'Base' ? '—' : signed(n - baseNet)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{c.sensNote}</p>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-border bg-muted/40 p-4 sm:p-5">
        <ShieldAlert className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{c.disclaimer}</p>
      </div>
    </section>
  );
}
