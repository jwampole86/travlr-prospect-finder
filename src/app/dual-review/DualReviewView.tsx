'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ClipboardCheck, Loader2, Wand2 } from 'lucide-react';
import { Card, cx } from '@/app/campaigns/shared';
import { Field, api, btnCls, inputCls, primaryBtnCls } from '@/app/seller-pipeline/ui';
import { PATH_LABELS } from '@/lib/dualAnalysis/leadDualAnalysis';
import type { DualPath } from '@/lib/dualAnalysis/pathRecommendation';
import ReviewPanel, { type QueueItem } from './ReviewPanel';

interface QueueResponse { items: QueueItem[]; awaiting: number; confirmed: number }
interface DraftResponse { created: number; considered: number; alreadyHandled: number; skipped: Array<{ reason: string; label: string; count: number }> }

const PAGE = 25;

export default function DualReviewView() {
  const [items, setItems] = useState<QueueItem[] | null>(null);
  const [awaiting, setAwaiting] = useState(0);
  const [confirmed, setConfirmed] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [state, setState] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [drafting, setDrafting] = useState(false);
  const [draftCount, setDraftCount] = useState(50);

  const load = useCallback(async (keepSelected?: string | null) => {
    try {
      const q = new URLSearchParams({ limit: String(PAGE) });
      if (/^[A-Za-z]{2}$/.test(state)) q.set('state', state);
      const res = await api<QueueResponse>(`/api/dual-analysis/queue?${q}`);
      setItems(res.items); setAwaiting(res.awaiting); setConfirmed(res.confirmed);
      setSelected((cur) => (keepSelected !== undefined ? keepSelected : cur && res.items.some((i) => i.id === cur) ? cur : res.items[0]?.id ?? null));
      setError(null);
    } catch (e) { setError((e as Error).message); setItems([]); }
  }, [state]);
  useEffect(() => { load(); }, [load]);

  async function draftMore() {
    setDrafting(true); setNotice(null); setError(null);
    try {
      const res = await api<DraftResponse>('/api/dual-analysis/drafts', { method: 'POST', body: { limit: draftCount, ...(/^[A-Za-z]{2}$/.test(state) ? { state } : {}) } });
      const skipped = res.skipped.map((s) => `${s.count} ${s.label.toLowerCase()}`).join('; ');
      setNotice(`Drafted ${res.created} of ${res.considered} leads for review.${skipped ? ` Skipped: ${skipped}.` : ''}`);
      await load();
    } catch (e) { setError((e as Error).message); } finally { setDrafting(false); }
  }

  function onConfirmed(id: string, path: DualPath) {
    const list = items ?? [];
    const index = list.findIndex((i) => i.id === id);
    const next = list[index + 1] ?? list[index - 1] ?? null;
    setItems(list.filter((i) => i.id !== id));
    setAwaiting((n) => Math.max(0, n - 1)); setConfirmed((n) => n + 1);
    setSelected(next?.id ?? null);
    setNotice(`Confirmed ${PATH_LABELS[path]}. The dashboard path strip now counts it.`);
  }

  const current = items?.find((i) => i.id === selected) ?? null;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5">
      <Card className="p-5 sm:p-6 bg-gradient-to-br from-primary/10 via-card to-card">
        <h1 className="text-xl sm:text-2xl font-bold flex items-center gap-2"><ClipboardCheck size={22} className="text-primary" /> Dual-path review</h1>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-3xl">
          Each lead below has a drafted sale-versus-rental analysis. Check the inputs, then confirm the suggested path or choose another with a reason. Nothing is quoted to an owner until a person confirms it here.
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <Stat label="Awaiting review" value={awaiting} />
          <Stat label="Confirmed" value={confirmed} />
          <Field label="State" className="w-24"><input className={inputCls} value={state} maxLength={2} placeholder="All" onChange={(e) => setState(e.target.value.toUpperCase())} aria-label="State filter" /></Field>
          <Field label="Draft from lead data" className="w-28">
            <select className={inputCls} value={draftCount} onChange={(e) => setDraftCount(Number(e.target.value))} aria-label="How many to draft">
              {[25, 50, 100, 200].map((n) => <option key={n} value={n}>{n} leads</option>)}
            </select>
          </Field>
          <button type="button" className={primaryBtnCls} onClick={draftMore} disabled={drafting}>{drafting ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}Draft analyses</button>
        </div>
        {notice && <p className="mt-3 text-xs text-emerald-700 dark:text-emerald-400" role="status">{notice}</p>}
        {error && <p className="mt-3 text-xs text-red-600" role="alert">{error}</p>}
      </Card>

      {items === null ? (
        <p className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Loading the queue…</p>
      ) : items.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm font-semibold text-foreground">Nothing waiting for review</p>
          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">Draft analyses from lead data above. Only leads with a sale price, researched rental rules and a rental estimate can be drafted; the result says how many were skipped and why.</p>
        </Card>
      ) : (
        <div className="grid lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] gap-5 items-start">
          <Card className="p-2 max-h-[70vh] overflow-y-auto" data-testid="review-queue">
            <ul>
              {items.map((i) => (
                <li key={i.id}>
                  <button type="button" onClick={() => setSelected(i.id)} aria-current={i.id === selected}
                    className={cx('w-full text-left rounded-xl px-3 py-2.5 min-h-[56px] transition-colors', i.id === selected ? 'bg-primary/10' : 'hover:bg-muted')}>
                    <span className="block text-sm font-medium text-foreground truncate">{i.address || 'Address not on record'}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
                      <span className="font-semibold text-foreground">{PATH_LABELS[i.record.recommendation.path]}</span>
                      {i.record.recommendation.confidence === 'needs_review' && <span className="text-amber-700 dark:text-amber-400">needs review</span>}
                      {i.score != null && <span>score {i.score}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {awaiting > items.length && <p className="px-3 py-2 text-[11px] text-muted-foreground">Showing the top {items.length} of {awaiting}. Confirm some and the next ones appear.</p>}
            {awaiting > items.length && <button type="button" className={cx(btnCls, 'w-full mt-1')} onClick={() => load()}>Refresh the list</button>}
          </Card>
          <div className="min-w-0">{current && <ReviewPanel key={current.id} item={current} onConfirmed={onConfirmed} />}</div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div className="rounded-xl border border-border bg-card px-4 py-2 min-w-[7rem]"><p className="text-xl font-bold tabular-nums text-foreground">{value.toLocaleString()}</p><p className="text-[11px] text-muted-foreground">{label}</p></div>;
}
