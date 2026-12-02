'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2, ChevronDown, Circle, ExternalLink, XCircle } from 'lucide-react';
import type { MetricId } from '@/lib/kpiDefinitions';

export type KpiStatus = 'ok' | 'warning' | 'critical' | 'error';
export type KpiGroup = 'operational' | 'dual' | 'screened';

export interface KpiRow {
  metricId: MetricId;
  label: string;
  /** One plain sentence. The SQL-style definition is kept apart and only shown on request. */
  description: string;
  definition: string;
  displayed: number | null;
  canonical: number | null;
  /** Absolute gap, used for the status. */
  difference: number | null;
  tolerance: number;
  status: KpiStatus;
  errorMessage: string | null;
  clickThroughFilter: string;
}

export const GROUP_TITLES: Record<KpiGroup, { title: string; note: string }> = {
  operational: { title: 'Operational KPIs', note: 'Leads, scores, verification and pipeline' },
  dual: { title: 'Dual Path Classification', note: 'Paths a person has confirmed' },
  screened: { title: 'First screen', note: 'Starting points from existing data, not recommendations' },
};

export const kpiGroupOf = (id: string): KpiGroup => (id.startsWith('DUAL_') ? 'dual' : id.startsWith('SCREENED_') ? 'screened' : 'operational');

/** A confirmed-path row where both sides read 0: nothing has been classified, which is different from a healthy match. */
export const isEmptyDual = (row: KpiRow) => kpiGroupOf(row.metricId) === 'dual' && row.displayed === 0 && row.canonical === 0 && row.status === 'ok';

/** Canonical minus dashboard, so a database that is ahead shows a plus. */
export const signedGap = (row: Pick<KpiRow, 'displayed' | 'canonical'>): number | null =>
  row.displayed === null || row.canonical === null ? null : row.canonical - row.displayed;

export function groupRows(rows: KpiRow[]): Array<{ group: KpiGroup; rows: KpiRow[] }> {
  return (['operational', 'dual', 'screened'] as KpiGroup[])
    .map(group => ({ group, rows: rows.filter(r => kpiGroupOf(r.metricId) === group) }))
    .filter(g => g.rows.length > 0);
}

const EMPTY_TEXT: Partial<Record<MetricId, string>> = {
  DUAL_AWAITING_REVIEW: 'Nothing is waiting for review',
};

const ACCENT: Record<KpiGroup, string> = {
  operational: 'border-l-transparent',
  dual: 'border-l-teal-500',
  screened: 'border-l-indigo-400/70',
};

function StatusIcon({ row, empty }: { row: KpiRow; empty: boolean }) {
  if (row.status === 'warning') return <span className="inline-flex items-center gap-1 text-amber-600 font-semibold" title="Dashboard and database counts differ"><AlertTriangle size={12} /><span className="text-[10px]">WARN</span></span>;
  if (row.status === 'critical') return <span className="inline-flex items-center gap-1 text-red-600 font-semibold" title="Dashboard and database counts differ a lot"><AlertTriangle size={12} /><span className="text-[10px]">CRIT</span></span>;
  if (row.status === 'error') return <span className="inline-flex items-center gap-1 text-red-600 font-semibold" title={row.errorMessage ?? 'A count could not be read'}><XCircle size={12} /><span className="text-[10px]">ERROR</span></span>;
  if (empty) return <span title="Nothing classified yet"><Circle size={12} className="text-muted-foreground/60" aria-label="Nothing classified yet" /></span>;
  return <span title="Dashboard and database agree"><CheckCircle2 size={13} className="text-emerald-500" aria-label="Matches" /></span>;
}

const num = 'text-right px-3 py-2.5 font-mono tabular-nums text-[13px]';

function Row({ row, group, open, toggle, preview }: { row: KpiRow; group: KpiGroup; open: boolean; toggle: () => void; preview: boolean }) {
  const empty = isEmptyDual(row);
  const gap = signedGap(row);
  const tint = row.status === 'error' ? 'bg-red-500/10' : row.status === 'critical' ? 'bg-red-500/5' : row.status === 'warning' ? 'bg-amber-500/5' : group === 'dual' ? 'bg-teal-500/[0.03]' : '';
  const secondary = row.errorMessage ?? (empty ? EMPTY_TEXT[row.metricId] ?? 'No classifications yet' : row.description);
  return (
    <>
      <tr className={`group border-b border-border/50 border-l-2 ${ACCENT[group]} ${tint} hover:bg-muted/40 transition-colors`} data-metric={row.metricId} data-empty={empty || undefined}>
        <td className="px-4 py-2.5 min-w-[200px]">
          <button type="button" onClick={toggle} aria-expanded={open} className="text-left w-full">
            <span className={`block text-sm font-medium ${empty ? 'text-muted-foreground' : 'text-foreground'}`}>{row.label}</span>
            <span className={`block text-[11px] mt-0.5 leading-snug ${row.errorMessage ? 'text-red-600 font-medium' : 'text-muted-foreground'}`}>{secondary}</span>
          </button>
        </td>
        <td className={`${num} ${empty ? 'text-muted-foreground' : 'text-foreground'}`}>{row.displayed !== null ? row.displayed.toLocaleString() : <span className="text-red-600 font-semibold text-[10px]">DATA ERROR</span>}</td>
        <td className={`${num} ${empty ? 'text-muted-foreground' : 'text-foreground'}`}>{row.canonical !== null ? row.canonical.toLocaleString() : <span className="text-red-600 font-semibold text-[10px]">DATA ERROR</span>}</td>
        <td className={`${num} font-semibold ${gap === null ? 'text-red-600' : gap === 0 ? 'text-muted-foreground' : row.status === 'critical' ? 'text-red-600' : 'text-amber-600'}`}>
          {gap === null ? 'N/A' : gap === 0 ? '—' : `${gap > 0 ? '+' : '−'}${Math.abs(gap).toLocaleString()}`}
        </td>
        <td className="px-3 py-2.5 text-center"><span className="inline-flex justify-center"><StatusIcon row={row} empty={empty} /></span></td>
        <td className="px-2 py-2.5 text-right whitespace-nowrap">
          {!preview && <Link
            href={row.clickThroughFilter}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-primary hover:bg-primary/10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
            aria-label={`Filter leads: ${row.label}`}
          >
            Filter leads <ExternalLink size={10} />
          </Link>}
        </td>
      </tr>
      {open && (
        <tr className={`border-b border-border/50 border-l-2 ${ACCENT[group]} bg-muted/20`}>
          <td colSpan={6} className="px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">How it is counted</p>
            <code className="block text-[11px] text-muted-foreground break-words whitespace-pre-wrap">{row.definition}</code>
            <p className="text-[11px] text-muted-foreground mt-2">Tolerance: a gap of more than {row.tolerance.toLocaleString()} between the dashboard and the database raises a warning.</p>
            {empty && (
              <p className="text-[11px] text-foreground mt-2">
                A lead is counted here once a person reviews its dual analysis and confirms the path. Until then it only shows in the first screen below.{' '}
                {!preview && <a href="#section-dual-path" className="text-primary hover:underline">See the Dual-Path Outcomes strip</a>}
              </p>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

/** Dashboard vs database counts, grouped so the dual-path metrics stand out. Definitions stay out of the way until a row is opened. */
export default function KpiReconciliationTable({ rows, preview = false }: { rows: KpiRow[]; preview?: boolean }) {
  const groups = useMemo(() => groupRows(rows), [rows]);
  const [collapsed, setCollapsed] = useState<Partial<Record<KpiGroup, boolean>>>({});
  const [openRow, setOpenRow] = useState<string | null>(null);
  const dualRows = rows.filter(r => kpiGroupOf(r.metricId) === 'dual' && r.metricId !== 'DUAL_AWAITING_REVIEW');
  const confirmed = dualRows.reduce((sum, r) => sum + (r.canonical ?? 0), 0);
  const screened = rows.filter(r => kpiGroupOf(r.metricId) === 'screened').reduce((sum, r) => sum + (r.canonical ?? 0), 0);
  const awaiting = rows.find(r => r.metricId === 'DUAL_AWAITING_REVIEW')?.canonical ?? 0;
  const noneConfirmed = dualRows.length > 0 && dualRows.every(r => isEmptyDual(r));

  return (
    <div className="max-h-[70vh] overflow-auto">
      <table className="w-full text-xs">
        <thead className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_hsl(var(--border))]">
          <tr>
            <th scope="col" className="text-left px-4 py-2 text-muted-foreground font-semibold">Metric</th>
            <th scope="col" className="text-right px-3 py-2 text-muted-foreground font-semibold">Dashboard</th>
            <th scope="col" className="text-right px-3 py-2 text-muted-foreground font-semibold">DB count</th>
            <th scope="col" className="text-right px-3 py-2 text-muted-foreground font-semibold">Diff</th>
            <th scope="col" className="text-center px-3 py-2 text-muted-foreground font-semibold">Status</th>
            <th scope="col" className="px-2 py-2"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        {groups.map(({ group, rows: groupRows_ }) => {
          const isCollapsed = !!collapsed[group];
          const meta = GROUP_TITLES[group];
          return (
            <tbody key={group}>
              <tr className="bg-muted/30 border-y border-border/60">
                <td colSpan={6} className="p-0">
                  <button
                    type="button"
                    onClick={() => setCollapsed(c => ({ ...c, [group]: !c[group] }))}
                    aria-expanded={!isCollapsed}
                    className={`w-full flex items-center gap-2 px-4 py-2 text-left border-l-2 ${ACCENT[group] === 'border-l-transparent' ? 'border-l-muted-foreground/30' : ACCENT[group]}`}
                  >
                    <ChevronDown size={12} className={`text-muted-foreground transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
                    <span className="text-xs font-semibold text-foreground">{meta.title}</span>
                    <span className="text-[11px] text-muted-foreground hidden sm:inline">{meta.note}</span>
                    {group === 'dual' && (
                      <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">
                        {confirmed.toLocaleString()} confirmed{awaiting > 0 ? ` · ${awaiting.toLocaleString()} awaiting review` : ''}{screened > 0 ? ` · ${screened.toLocaleString()} screened` : ''}
                      </span>
                    )}
                    {group !== 'dual' && <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">{groupRows_.length} metrics</span>}
                  </button>
                </td>
              </tr>
              {group === 'dual' && !isCollapsed && noneConfirmed && (
                <tr className="border-b border-border/50 border-l-2 border-l-teal-500">
                  <td colSpan={6} className="px-4 py-2.5 text-[11px] text-muted-foreground">
                    No paths have been confirmed yet, so these rows read 0 and show a neutral dot instead of a green check.{' '}
                    {awaiting > 0 ? `${awaiting.toLocaleString()} saved analyses are waiting for review. ` : ''}
                    {!preview && <a href="#section-dual-path" className="text-primary hover:underline">View the Dual-Path Outcomes strip</a>}
                  </td>
                </tr>
              )}
              {!isCollapsed && groupRows_.map(row => (
                <Row key={row.metricId} preview={preview} row={row} group={group} open={openRow === row.metricId} toggle={() => setOpenRow(o => (o === row.metricId ? null : row.metricId))} />
              ))}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}
