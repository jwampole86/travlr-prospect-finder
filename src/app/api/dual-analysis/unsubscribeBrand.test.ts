import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

let priceType: string | null = 'sale';
let tokenRow: { id: string; lead_id: string; used_at: string | null } | null = { id: 't1', lead_id: 'L1', used_at: null };

const chain = (result: unknown): Record<string, unknown> => {
  const c: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'is', 'update', 'insert']) c[m] = () => c;
  c.single = async () => ({ data: tokenRow, error: tokenRow ? null : { message: 'none' } });
  c.maybeSingle = async () => ({ data: { price_type: priceType }, error: null });
  c.then = (res: (v: unknown) => unknown) => Promise.resolve(result).then(res);
  return c;
};
vi.mock('@/lib/supabaseAdmin', () => ({ getSupabaseAdmin: () => ({ from: () => chain({ data: null, error: null }) }) }));

import { GET } from '../cadence/unsubscribe/route';
const call = (token = 'abc') => GET(new NextRequest(`https://avyropro.ai/api/cadence/unsubscribe?token=${token}`));

beforeEach(() => { priceType = 'sale'; tokenRow = { id: 't1', lead_id: 'L1', used_at: null }; });

describe('unsubscribe page', () => {
  it('names NAVEO Homes for a sale lead and NAVEO Stays for a rental lead', async () => {
    expect(await (await call()).text()).toContain('emails from NAVEO Homes.');
    priceType = 'rent';
    expect(await (await call()).text()).toContain('emails from NAVEO Stays.');
  });

  it('keeps the brand when the link was already used, and stays neutral for a bad link', async () => {
    tokenRow = { id: 't1', lead_id: 'L1', used_at: '2026-12-01T00:00:00Z' };
    expect(await (await call()).text()).toContain('NAVEO Homes');
    tokenRow = null;
    const res = await call();
    expect(res.status).toBe(404);
    expect(await res.text()).not.toContain('NAVEO Stays');
  });

  it('rejects a missing token', async () => {
    expect((await GET(new NextRequest('https://avyropro.ai/api/cadence/unsubscribe'))).status).toBe(400);
  });
});
