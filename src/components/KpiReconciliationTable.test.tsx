import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import KpiReconciliationTable, { groupRows, isEmptyDual, kpiGroupOf, signedGap, type KpiRow } from './KpiReconciliationTable';
import type { MetricId } from '@/lib/kpiDefinitions';

const row = (metricId: MetricId, over: Partial<KpiRow> = {}): KpiRow => ({
  metricId, label: metricId, description: `About ${metricId}`, definition: "dual_path = 'sell_earn' — get_dual_path_counts RPC",
  displayed: 10, canonical: 10, difference: 0, tolerance: 5, status: 'ok', errorMessage: null, clickThroughFilter: '/lead-management', ...over,
});

describe('grouping', () => {
  it('puts dual and screened metrics in their own groups, operational first', () => {
    expect(kpiGroupOf('TOTAL_LEADS')).toBe('operational');
    expect(kpiGroupOf('DUAL_SELL_EARN')).toBe('dual');
    expect(kpiGroupOf('SCREENED_SELL_ONLY')).toBe('screened');
    const g = groupRows([row('SCREENED_SELL_ONLY'), row('DUAL_SELL_ONLY'), row('TOTAL_LEADS')]);
    expect(g.map(x => x.group)).toEqual(['operational', 'dual', 'screened']);
  });

  it('drops empty groups', () => {
    expect(groupRows([row('TOTAL_LEADS')]).map(x => x.group)).toEqual(['operational']);
  });
});

describe('signedGap and empty state', () => {
  it('is canonical minus dashboard, null when a side is missing', () => {
    expect(signedGap({ displayed: 1842, canonical: 1850 })).toBe(8);
    expect(signedGap({ displayed: 1850, canonical: 1842 })).toBe(-8);
    expect(signedGap({ displayed: null, canonical: 1 })).toBeNull();
  });

  it('treats a matching 0 on a dual row as empty, but not on an operational row or a mismatch', () => {
    expect(isEmptyDual(row('DUAL_SELL_EARN', { displayed: 0, canonical: 0 }))).toBe(true);
    expect(isEmptyDual(row('TOTAL_LEADS', { displayed: 0, canonical: 0 }))).toBe(false);
    expect(isEmptyDual(row('DUAL_SELL_EARN', { displayed: 0, canonical: 3, status: 'warning' }))).toBe(false);
  });
});

describe('KpiReconciliationTable', () => {
  const rows = [
    row('TOTAL_LEADS', { label: 'Total Leads', displayed: 1000, canonical: 1000 }),
    row('DUAL_SELL_EARN', { label: 'Dual Path: Sell + Earn', displayed: 0, canonical: 0 }),
    row('DUAL_SELL_ONLY', { label: 'Dual Path: Sell only', displayed: 0, canonical: 0 }),
    row('DUAL_AWAITING_REVIEW', { label: 'Dual Analyses Awaiting Review', displayed: 0, canonical: 0 }),
    row('SCREENED_SELL_EARN', { label: 'Screened: Sell + Earn candidates', displayed: 72656, canonical: 72656 }),
  ];
  const html = renderToStaticMarkup(<KpiReconciliationTable rows={rows} />);

  it('shows plain descriptions, not the definition, and keeps the definition out until opened', () => {
    expect(html).toContain('About TOTAL_LEADS');
    expect(html).not.toContain('get_dual_path_counts RPC');
  });

  it('has a Dual Path Classification header with a confirmed/screened summary and an empty-state note', () => {
    expect(html).toContain('Dual Path Classification');
    expect(html).toContain('0 confirmed');
    expect(html).toContain('72,656 screened');
    expect(html).toContain('No paths have been confirmed yet');
    expect(html).toContain('href="#section-dual-path"');
  });

  it('marks empty dual rows quietly instead of with a green check', () => {
    expect(html).toContain('No classifications yet');
    expect(html).toContain('Nothing is waiting for review');
    expect(html.match(/data-empty/g)?.length).toBe(3);
    expect(html).toContain('Nothing classified yet');
  });

  it('adds a Filter leads action to every row and a sticky header', () => {
    expect(html.match(/Filter leads:/g)?.length).toBe(rows.length);
    expect(html).toContain('sticky top-0');
  });

  it('shows a signed gap and a warning for a mismatch', () => {
    const mismatch = renderToStaticMarkup(<KpiReconciliationTable rows={[row('DUAL_SELL_EARN', { displayed: 1842, canonical: 1850, difference: 8, tolerance: 1, status: 'warning' })]} />);
    expect(mismatch).toContain('+8');
    expect(mismatch).toContain('WARN');
    expect(mismatch).not.toContain('data-empty');
  });

  it('reports a failed count as a data error, never as zero', () => {
    const failed = renderToStaticMarkup(<KpiReconciliationTable rows={[row('DUAL_SELL_EARN', { canonical: null, difference: null, status: 'error', errorMessage: 'DB query failed' })]} />);
    expect(failed).toContain('DATA ERROR');
    expect(failed).toContain('DB query failed');
    expect(failed).toContain('N/A');
  });
});
