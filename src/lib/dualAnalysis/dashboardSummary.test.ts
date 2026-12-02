import { describe, expect, it } from 'vitest';
import { buildPathStrip, eligibilityHref, groupEligibility, pathHref, tileHref } from './dashboardSummary';

describe('buildPathStrip', () => {
  it('lists all four paths with counts and shares of the reviewed total', () => {
    const { total, items } = buildPathStrip({ sell_earn: 6, sell_only: 3, investor_exit: 1 });
    expect(total).toBe(10);
    expect(items.map(i => i.path)).toEqual(['sell_earn', 'rent_then_list', 'sell_only', 'investor_exit']);
    expect(items.find(i => i.path === 'sell_earn')).toMatchObject({ label: 'Sell + Earn', count: 6, share: 0.6 });
    expect(items.find(i => i.path === 'rent_then_list')).toMatchObject({ count: 0, share: 0 });
  });

  it('adds screened leads to the headline total and keeps the parts apart', () => {
    const { total, confirmedTotal, items } = buildPathStrip({ sell_earn: 2 }, { sell_earn: 8, sell_only: 10 });
    expect(total).toBe(20);
    expect(confirmedTotal).toBe(2);
    expect(items.find(i => i.path === 'sell_earn')).toMatchObject({ count: 2, screened: 8, total: 10, share: 0.5 });
    expect(items.find(i => i.path === 'sell_only')).toMatchObject({ count: 0, screened: 10, total: 10 });
    expect(items.find(i => i.path === 'investor_exit')).toMatchObject({ total: 0, share: 0 });
  });

  it('opens the screened list while nothing is confirmed, then the confirmed list', () => {
    const only = buildPathStrip({}, { sell_only: 5, sell_earn: 5 }).items;
    expect(tileHref(only.find(i => i.path === 'sell_only')!)).toBe('/lead-management?regulation=Prohibited');
    expect(tileHref(only.find(i => i.path === 'sell_earn')!)).toBe('/lead-management?regulation=Allowed');
    expect(tileHref(only.find(i => i.path === 'investor_exit')!)).toBe('/lead-management?dualPath=investor_exit');
    const operating = buildPathStrip({}, { investor_exit: 11 }).items.find(i => i.path === 'investor_exit')!;
    expect(tileHref(operating)).toBe('/lead-management?operatingRental=true');
    const confirmed = buildPathStrip({ sell_only: 1 }, { sell_only: 5 }).items.find(i => i.path === 'sell_only')!;
    expect(tileHref(confirmed)).toBe('/lead-management?dualPath=sell_only');
  });

  it('has zero shares when nothing is reviewed', () => {
    const { total, items } = buildPathStrip({});
    expect(total).toBe(0);
    expect(items.every(i => i.count === 0 && i.share === 0)).toBe(true);
  });
});

describe('groupEligibility', () => {
  const rows = [
    { status: 'Allowed', count: 50 }, { status: 'ALLOWED', count: 10 },
    { status: 'Restricted', count: 20 }, { status: 'PERMIT_REQUIRED', count: 5 }, { status: 'Review Required', count: 5 },
    { status: 'Prohibited', count: 8 }, { status: 'Unknown', count: 2 },
  ];

  it('groups both spellings and keeps shares of the whole', () => {
    const { total, items } = groupEligibility(rows);
    expect(total).toBe(100);
    expect(items.map(i => [i.group, i.count])).toEqual([['eligible', 60], ['conditional', 30], ['not_eligible', 8], ['unknown', 2]]);
    expect(items[0].share).toBe(0.6);
  });

  it('treats an unrecognised status as unknown', () => {
    const { items } = groupEligibility([{ status: 'Weird', count: 4 }]);
    expect(items.find(i => i.group === 'unknown')?.count).toBe(4);
  });

  it('links a group to the stored statuses that exist', () => {
    const { items } = groupEligibility(rows);
    expect(eligibilityHref(items[0])).toBe('/lead-management?regulation=Allowed&regulation=ALLOWED');
    expect(eligibilityHref(groupEligibility([]).items[3])).toBe('/lead-management?regulation=Unknown');
  });
});

describe('pathHref', () => {
  it('filters the lead list by path', () => {
    expect(pathHref('sell_earn')).toBe('/lead-management?dualPath=sell_earn');
  });
});
