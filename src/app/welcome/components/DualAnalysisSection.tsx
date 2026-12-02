import { Scale, Home, KeyRound, ShieldAlert } from 'lucide-react';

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

const PATHS = [
  { path: 'Sell only', when: 'Rental is not eligible, or the owner needs an unencumbered sale.' },
  { path: 'Sell + Earn', when: 'Eligible, operationally ready, and projected net income is positive during the sale window.' },
  { path: 'Rent while preparing to list', when: 'A longer timeline allows bookings before active showings begin.' },
  { path: 'Investor exit', when: 'The property suits buyers seeking an income-producing asset (full disclosure provided).' },
];

const th = 'text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide px-3 py-2 border-b border-border';
const td = 'px-3 py-2 text-sm text-foreground border-b border-border/60';
const tdNum = `${td} text-right tabular-nums whitespace-nowrap`;

export default function DualAnalysisSection() {
  return (
    <section id="dual-analysis" className="max-w-5xl mx-auto px-5 sm:px-6 pb-16">
      <div className="text-center mb-8 max-w-3xl mx-auto">
        <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-3">Transparent Dual Analysis</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground">See both paths before you decide.</h2>
        <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
          AVYRO AI runs a sales analysis and a temporary rental analysis independently, then recommends the path that fits the property, local rules, and the owner&apos;s timeline. Neither analysis assumes the other is correct, and every estimate lists its key assumptions.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center"><Home className="w-4 h-4 text-primary" /></div>
            <h3 className="text-lg font-bold text-foreground">Sales analysis</h3>
          </div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Inputs</p>
          <ul className="text-sm text-foreground list-disc pl-5 space-y-1 mb-3">
            <li>Property attributes and condition indicators</li>
            <li>Recent comparable sales and active listings</li>
            <li>Local market velocity and days-on-market trends</li>
            <li>Typical selling costs</li>
          </ul>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Outputs</p>
          <ul className="text-sm text-foreground list-disc pl-5 space-y-1">
            <li>Estimated market value range and comps summary</li>
            <li>Estimated time-to-offer range</li>
            <li>Projected net proceeds after typical selling costs</li>
          </ul>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center"><KeyRound className="w-4 h-4 text-primary" /></div>
            <h3 className="text-lg font-bold text-foreground">Temporary rental / management analysis</h3>
          </div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Inputs</p>
          <ul className="text-sm text-foreground list-disc pl-5 space-y-1 mb-3">
            <li>Property attributes and short-term rental suitability</li>
            <li>Market occupancy and average daily rate ranges for similar properties</li>
            <li>Local regulatory status: permit, zoning and HOA</li>
            <li>Operating costs: management, cleaning, utilities, supplies, reserves</li>
            <li>Sale-timeline constraints, including showings and handover</li>
          </ul>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Outputs</p>
          <ul className="text-sm text-foreground list-disc pl-5 space-y-1">
            <li>Eligibility: eligible, not eligible, or conditional</li>
            <li>Projected gross revenue range and estimated operating costs</li>
            <li>Projected net temporary income for the relevant window</li>
            <li>Key assumptions and major sensitivities</li>
          </ul>
        </div>
      </div>

      <div className="mt-5 bg-card border border-border rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center"><Scale className="w-4 h-4 text-primary" /></div>
          <h3 className="text-lg font-bold text-foreground">How the path is recommended</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px]">
            <thead><tr><th className={th}>Path</th><th className={th}>When it is recommended</th></tr></thead>
            <tbody>
              {PATHS.map((p) => (
                <tr key={p.path}><td className={`${td} font-semibold whitespace-nowrap`}>{p.path}</td><td className={td}>{p.when}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Recommendations are generated by AVYRO AI and reviewed before any partner introduction.</p>
      </div>

      <div className="mt-8 mb-3">
        <h3 className="text-xl font-bold text-foreground">Worked examples</h3>
        <p className="text-sm text-muted-foreground mt-1">Illustrative only. Sale costs are assumed at {Math.round(SELLING_COST_RATE * 100)}% of value, and rental figures cover a {NIGHTS / 30}-month ({NIGHTS}-night) window.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-6">
          <p className="text-sm font-semibold text-foreground">Example 1: Eligible, &ldquo;Sell + Earn&rdquo;</p>
          <p className="text-xs text-muted-foreground mb-3">3-bedroom home, 4-month expected sale window</p>
          <table className="w-full">
            <tbody>
              <tr><td className={td}>Estimated value (midpoint)</td><td className={tdNum}>{usd(ex1.value)}</td></tr>
              <tr><td className={td}>Typical selling costs</td><td className={tdNum}>{usd(-ex1Selling)}</td></tr>
              <tr><td className={`${td} font-semibold`}>Estimated net proceeds</td><td className={`${tdNum} font-semibold`}>{usd(ex1.value - ex1Selling)}</td></tr>
              <tr><td className={td}>Rental gross ({Math.round(ex1.occupancy * 100)}% occupancy × ${ex1.adr} ADR)</td><td className={tdNum}>{usd(ex1Gross)}</td></tr>
              <tr><td className={td}>Operating costs (management, cleaning, utilities, reserves)</td><td className={tdNum}>{usd(-ex1.opCosts)}</td></tr>
              <tr><td className={`${td} font-semibold`}>Estimated net temporary income</td><td className={`${tdNum} font-semibold`}>{usd(ex1Net)}</td></tr>
            </tbody>
          </table>
          <p className="mt-3 text-sm text-foreground"><span className="font-semibold">Recommendation:</span> Sell + Earn</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-6">
          <p className="text-sm font-semibold text-foreground">Example 2: Not eligible, &ldquo;Sell only&rdquo;</p>
          <p className="text-xs text-muted-foreground mb-3">Condo with an HOA short-term rental prohibition</p>
          <table className="w-full">
            <tbody>
              <tr><td className={td}>Estimated value (midpoint)</td><td className={tdNum}>{usd(ex2Value)}</td></tr>
              <tr><td className={td}>Typical selling costs</td><td className={tdNum}>{usd(-ex2Selling)}</td></tr>
              <tr><td className={`${td} font-semibold`}>Estimated net proceeds</td><td className={`${tdNum} font-semibold`}>{usd(ex2Value - ex2Selling)}</td></tr>
              <tr><td className={td}>Rental eligibility</td><td className={tdNum}>Not eligible (HOA rules)</td></tr>
              <tr><td className={`${td} font-semibold`}>Net temporary income</td><td className={`${tdNum} font-semibold`}>{usd(0)}</td></tr>
            </tbody>
          </table>
          <p className="mt-3 text-sm text-foreground"><span className="font-semibold">Recommendation:</span> Sell only</p>
        </div>
      </div>

      <div className="mt-5 bg-card border border-border rounded-2xl p-5 sm:p-6">
        <h3 className="text-lg font-bold text-foreground">Sensitivity: how the rental number moves</h3>
        <p className="text-sm text-muted-foreground mt-1 mb-4">
          Sale estimates are anchored by comps and typical costs. Temporary rental income is more variable, so Example 1 is re-run with the key assumptions moved. Break-even occupancy at the base ADR and costs is about {Math.round(breakEvenOccupancy * 100)}%.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px]">
            <thead>
              <tr>
                <th className={th}>Scenario</th>
                <th className={`${th} text-right`}>Occupancy</th>
                <th className={`${th} text-right`}>ADR</th>
                <th className={`${th} text-right`}>Operating costs</th>
                <th className={`${th} text-right`}>Net income</th>
                <th className={`${th} text-right`}>vs. base</th>
              </tr>
            </thead>
            <tbody>
              {SCENARIOS.map((s) => {
                const n = net(s.occupancy, s.adr, s.opCosts);
                return (
                  <tr key={s.name}>
                    <td className={`${td} font-medium`}>{s.name}</td>
                    <td className={tdNum}>{Math.round(s.occupancy * 100)}%</td>
                    <td className={tdNum}>${s.adr}</td>
                    <td className={tdNum}>{usd(s.opCosts)}</td>
                    <td className={`${tdNum} font-semibold`}>{usd(n)}</td>
                    <td className={tdNum}>{s.name === 'Base' ? '—' : signed(n - baseNet)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Operating costs are held at the stated amount in each scenario. A property that is positive in the base case but turns negative under a modest decline is a higher-risk &ldquo;Sell + Earn&rdquo; candidate.</p>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-border bg-muted/40 p-4 sm:p-5">
        <ShieldAlert className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          Estimates are illustrative and based on market data and stated assumptions. They are not offers to rent, appraisals, or guarantees of income or sale price. Actual results depend on demand, pricing, local regulations, operating costs, and the sale timeline. AVYRO AI does not provide brokerage, legal, tax, or investment advice. Representation is handled by licensed partner brokerages.
        </p>
      </div>
    </section>
  );
}
