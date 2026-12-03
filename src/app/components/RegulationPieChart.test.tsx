// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';

const rpc = vi.fn();
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ rpc }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: () => {} }) }));
vi.mock('next/link', () => ({ default: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a> }));

import RegulationPieChart from './RegulationPieChart';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as { ResizeObserver?: unknown }).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };

const insights = (allowed: number) => [
  { status: 'Allowed', state: 'CO', count: allowed, avg_score: 60, action_needed: 1, luxury: 0, phone: 2 },
  { status: 'Unknown', state: 'CO', count: 10, avg_score: 40, action_needed: 0, luxury: 0, phone: 1 },
];
const breakdown = [{ status: 'Allowed', count: 5 }, { status: 'Unknown', count: 10 }];

let container: HTMLDivElement;
let root: Root;
const render = (props: { insightsState?: string; refreshKey?: number }) => act(async () => { root.render(<RegulationPieChart regulationBreakdown={breakdown} {...props} />); });

beforeEach(() => {
  rpc.mockReset();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => { act(() => root.unmount()); container.remove(); });

describe('RegulationPieChart refresh', () => {
  it('loads the per-state insights once when it first appears', async () => {
    rpc.mockResolvedValue({ data: insights(100), error: null });
    await render({ insightsState: 'all', refreshKey: 1 });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith('get_regulation_insights', { p_state: 'all' });
  });

  it('reloads the insights whenever the dashboard refreshes (refreshKey changes), and shows the new numbers', async () => {
    rpc.mockResolvedValueOnce({ data: insights(100), error: null }).mockResolvedValueOnce({ data: insights(4321), error: null });
    await render({ insightsState: 'all', refreshKey: 1 });
    expect(container.textContent).toContain('100');
    expect(container.textContent).not.toContain('4,321');
    await render({ insightsState: 'all', refreshKey: 2 });
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(container.textContent).toMatch(/4,?321/);
  });

  it('does not reload on an unrelated re-render', async () => {
    rpc.mockResolvedValue({ data: insights(100), error: null });
    await render({ insightsState: 'all', refreshKey: 1 });
    await render({ insightsState: 'all', refreshKey: 1 });
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it('keeps showing the last good numbers when a refresh fails', async () => {
    rpc.mockResolvedValueOnce({ data: insights(100), error: null }).mockResolvedValueOnce({ data: null, error: { message: 'timeout' } });
    await render({ insightsState: 'all', refreshKey: 1 });
    await render({ insightsState: 'all', refreshKey: 2 });
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(container.textContent).toContain('100');
  });

  it('reloads when the selected state changes, and never queries when no state is given (previews)', async () => {
    rpc.mockResolvedValue({ data: insights(100), error: null });
    await render({ insightsState: 'all', refreshKey: 1 });
    await render({ insightsState: 'CO', refreshKey: 1 });
    expect(rpc).toHaveBeenLastCalledWith('get_regulation_insights', { p_state: 'CO' });
    rpc.mockClear();
    await render({ refreshKey: 5 });
    expect(rpc).not.toHaveBeenCalled();
  });
});
