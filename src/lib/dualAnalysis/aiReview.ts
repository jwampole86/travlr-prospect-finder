import { scrub } from '@/lib/ava/deeper';
import type { DualAnalysisRecord } from './leadDualAnalysis';
import { PATH_LABELS } from './leadDualAnalysis';
import { SHORT_WINDOW_DAYS, rentalGross, rentalNet, type DualPath } from './pathRecommendation';

/**
 * An AI (Anthropic) second opinion on a dual analysis, for the person who confirms it. It reads only the numbers, the assumptions and the rules
 * that fired: never an owner's name, contact details or address. It is advisory. It cannot confirm a path, change one, or send anything; a person
 * still reviews and confirms. Plain arithmetic is checked in code first so the model is not asked to be a calculator.
 */

export type ReviewVerdict = 'agree' | 'questions' | 'disagree';
export type IssueSeverity = 'high' | 'medium' | 'low';

export interface ConsistencyCheck { name: string; ok: boolean; detail: string }
export interface ReviewIssue { severity: IssueSeverity; topic: string; note: string }

export interface AiReview {
  verdict: ReviewVerdict;
  summary: string;
  issues: ReviewIssue[];
  /** A different path the reviewer thinks fits better, when it disagrees. Never applied automatically. */
  suggestedPath: DualPath | null;
  /** Statements a reader should be told that the analysis does not give. */
  missingCaveats: string[];
  checks: ConsistencyCheck[];
  model: string;
  reviewedAt: string;
}

const PATHS = Object.keys(PATH_LABELS) as DualPath[];

/** Recomputes what the record states from its own inputs. A mismatch means the record was edited or built wrongly. */
export function consistencyChecks(record: DualAnalysisRecord): ConsistencyCheck[] {
  const checks: ConsistencyCheck[] = [];
  const { sale, rental, sensitivity, recommendation } = record;
  const near = (a: number, b: number, tol = 1) => Math.abs(a - b) <= tol;

  checks.push({ name: 'Value range is ordered', ok: sale.valueLow > 0 && sale.valueHigh >= sale.valueLow, detail: `${sale.valueLow} to ${sale.valueHigh}` });
  checks.push({ name: 'Midpoint is the middle of the range', ok: near(sale.valueMid, (sale.valueLow + sale.valueHigh) / 2), detail: `midpoint ${sale.valueMid}` });
  checks.push({ name: 'Selling costs match the rate', ok: near(sale.sellingCosts, sale.valueMid * sale.sellingCostRate), detail: `${sale.sellingCosts} vs ${Math.round(sale.valueMid * sale.sellingCostRate)}` });
  checks.push({ name: 'Net proceeds = midpoint - selling costs', ok: near(sale.netProceeds, sale.valueMid - sale.sellingCosts), detail: `${sale.netProceeds}` });

  if (rental.eligibility === 'not_eligible') {
    checks.push({ name: 'No rental income is shown for a not-eligible property', ok: rental.netIncome === null && rental.grossRevenue === null, detail: 'rental figures must be empty' });
    checks.push({ name: 'Not eligible leads to Sell only', ok: recommendation.path === 'sell_only', detail: PATH_LABELS[recommendation.path] });
  } else if (rental.assumptions) {
    const a = rental.assumptions;
    checks.push({ name: 'Gross revenue matches occupancy x nights x rate', ok: rental.grossRevenue !== null && near(rental.grossRevenue, rentalGross(a)), detail: `${rental.grossRevenue} vs ${Math.round(rentalGross(a))}` });
    checks.push({ name: 'Net income matches gross after costs and setup', ok: rental.netIncome !== null && near(rental.netIncome, rentalNet(a)), detail: `${rental.netIncome} vs ${Math.round(rentalNet(a))}` });
    checks.push({ name: 'Occupancy and expense ratio are between 0 and 100%', ok: a.occupancy >= 0 && a.occupancy <= 1 && a.expenseRatio >= 0 && a.expenseRatio <= 1, detail: `${Math.round(a.occupancy * 100)}% occupancy, ${Math.round(a.expenseRatio * 100)}% costs` });
    checks.push({ name: 'Sensitivity base equals the net income shown', ok: !!sensitivity && rental.netIncome !== null && near(sensitivity.base, rental.netIncome), detail: sensitivity ? `${Math.round(sensitivity.base)}` : 'missing' });
    if (a.windowDays < SHORT_WINDOW_DAYS) checks.push({ name: 'Short window carries a flag', ok: recommendation.flags.includes('short_window_haircut'), detail: `${a.windowDays} days` });
  } else {
    checks.push({ name: 'An eligible property has a rental analysis', ok: recommendation.flags.includes('rental_analysis_missing'), detail: 'rental analysis missing and flagged' });
  }
  if (rental.eligibility === 'conditional') checks.push({ name: 'Conditional eligibility has a note', ok: !!rental.conditionNote?.trim(), detail: rental.conditionNote ? 'note present' : 'no note' });
  return checks;
}

const RULES = `The rules the analysis follows, in priority order:
1. Sell only: rental not eligible; or projected net temporary income is zero or less; or the owner needs an unencumbered or fastest sale; or showings and rentals cannot share the window.
2. Sell + Earn: eligible (or conditional with a short path), net income positive during a sale window of 6 months or less, property ready, showings can be coordinated.
3. Rent while preparing to list: eligible, net positive, sale timeline over 6 months or owner not ready to list, with a booking window before showings begin.
4. Investor exit: not "not eligible", and there is positive trailing income history, an owner preference for an investor buyer, or the property is worth more as an income asset, with full disclosure available.
A rental path whose net turns zero or negative in any one of these separate downside cases must be flagged as needing review: conservative (occupancy -10 points together with a 10 percent lower rate), expenseStress (costs +8 points), or shortWindow (a month less). They are not combined. A downside case that is lower but still positive is not a breach; mention it only as a dependence on the assumptions. The inputs the rules used are under ruleInputs. Fields such as timeToOfferMonths are informational and are not rule inputs; do not raise an issue about a field only because it is empty unless a rule needs it. Windows under 60 days get a 5-point occupancy haircut.`;

export const REVIEW_SYSTEM = `You are a careful second reviewer of a property sale-versus-temporary-rental analysis. A person will confirm or change the recommended path after reading your review. You do not confirm anything.

Review only the data given. Do not invent comparables, market data, regulations or facts about the property. If something cannot be judged from the data, say so. Do not give legal, tax or investment advice. Never describe estimates as guaranteed.

Look for: whether the recommended path follows from the stated rules; assumptions that look implausible or optimistic (occupancy, daily rate, cost ratio, window length) and how much the result depends on them; whether the sensitivity cases support the recommendation; missing caveats an owner should be told; anything inconsistent between the sale and rental sides.

${RULES}

Answer with one JSON object and nothing else:
{"verdict":"agree"|"questions"|"disagree","summary":"1-3 sentences","issues":[{"severity":"high"|"medium"|"low","topic":"short","note":"one sentence"}],"suggestedPath":"sell_only"|"sell_earn"|"rent_then_list"|"investor_exit"|null,"missingCaveats":["..."]}
Use "agree" when the recommendation follows from the data with no material concerns, "questions" when it may be right but something needs checking, and "disagree" when the data points to a different path (then give suggestedPath). At most 6 issues.`;

/** The message the model sees. Contains no name, address or contact detail; the condition note is scrubbed of emails and numbers. */
export function buildReviewPrompt(record: DualAnalysisRecord, checks: ConsistencyCheck[] = consistencyChecks(record)): string {
  const { sale, rental, sensitivity, recommendation } = record;
  const payload = {
    sale: { valueLow: sale.valueLow, valueHigh: sale.valueHigh, midpoint: sale.valueMid, sellingCostRate: sale.sellingCostRate, sellingCosts: sale.sellingCosts, netProceeds: sale.netProceeds, timeToOfferMonths: sale.timeToOfferMonths ?? null },
    rental: {
      eligibility: rental.eligibility,
      conditionNote: rental.conditionNote ? scrub(rental.conditionNote).slice(0, 300) : null,
      assumptions: rental.assumptions,
      grossRevenue: rental.grossRevenue, operatingCosts: rental.operatingCosts, netIncome: rental.netIncome,
    },
    // The condition note is already sent, scrubbed, under rental; leaving it out here keeps one scrubbed copy.
    ruleInputs: record.ruleInputs ? (({ conditionNote: _note, ...rest }) => rest)(record.ruleInputs) : 'not recorded',
    sensitivity,
    recommendation: { path: PATH_LABELS[recommendation.path], rationale: recommendation.rationale, rulesFired: recommendation.rulesFired, confidence: recommendation.confidence, flags: recommendation.flags, alternatePath: recommendation.alternatePath ? PATH_LABELS[recommendation.alternatePath] : null },
    arithmeticChecks: checks.map(c => ({ check: c.name, passed: c.ok, detail: c.detail })),
  };
  return `Review this analysis.\n\n${JSON.stringify(payload, null, 1)}`;
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** Reads the model's JSON. Returns null if it is not a usable review, so a malformed answer is never saved as one. */
export function parseAiReview(raw: string, meta: { model: string; checks: ConsistencyCheck[]; now?: Date }): AiReview | null {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  let j: Record<string, unknown>;
  try { j = JSON.parse(raw.slice(start, end + 1)); } catch { return null; }
  if (!j || typeof j !== 'object') return null;
  const verdict = j.verdict;
  if (verdict !== 'agree' && verdict !== 'questions' && verdict !== 'disagree') return null;
  const summary = text(j.summary, 600);
  if (!summary) return null;
  const issues: ReviewIssue[] = (Array.isArray(j.issues) ? j.issues : []).flatMap((i): ReviewIssue[] => {
    const o = i as Record<string, unknown>;
    const severity = o?.severity;
    const note = text(o?.note, 400);
    if ((severity !== 'high' && severity !== 'medium' && severity !== 'low') || !note) return [];
    return [{ severity, topic: text(o.topic, 60) || 'General', note }];
  }).slice(0, 6);
  const suggested = typeof j.suggestedPath === 'string' && (PATHS as string[]).includes(j.suggestedPath) ? (j.suggestedPath as DualPath) : null;
  return {
    verdict,
    summary,
    issues,
    // A suggested path only makes sense when the reviewer disagrees.
    suggestedPath: verdict === 'disagree' ? suggested : null,
    missingCaveats: (Array.isArray(j.missingCaveats) ? j.missingCaveats : []).map(c => text(c, 300)).filter(Boolean).slice(0, 5),
    checks: meta.checks,
    model: meta.model,
    reviewedAt: (meta.now ?? new Date()).toISOString(),
  };
}

/** Failed arithmetic checks mean a person should look before relying on anything else in the review. */
export const failedChecks = (review: Pick<AiReview, 'checks'>) => review.checks.filter(c => !c.ok);
