import { beforeEach, describe, expect, it, vi } from 'vitest';

const inserted: Record<string, unknown>[] = [];
const updated: Record<string, unknown>[] = [];
const candidates: Record<string, unknown>[] = [];
const recordConsent = vi.fn().mockResolvedValue(undefined);
const recordSellerSignal = vi.fn().mockResolvedValue({ opportunity: { id: 'opp-1' }, created: true });

vi.mock('next/server', async (importOriginal) => ({
  ...await importOriginal<typeof import('next/server')>(),
  after: vi.fn(),
}));
vi.mock('@/lib/leadEstimateFill', () => ({ fillEstimateForNewLead: vi.fn() }));
vi.mock('@/lib/seller/consentLedger', () => ({ recordConsent: (...args: unknown[]) => recordConsent(...args) }));
vi.mock('@/lib/seller/naveoAccess', () => ({ naveoSellerAccess: () => ({ userId: 'u1', organizationId: 'org1' }) }));
vi.mock('@/lib/seller/sellerPipeline', () => ({ recordSellerSignal: (...args: unknown[]) => recordSellerSignal(...args) }));
vi.mock('@/lib/supabaseAdmin', () => ({
  getSupabaseAdmin: () => ({
    from: (table: string) => ({
      select: () => ({ eq: () => ({ ilike: () => ({ limit: async () => ({ data: candidates }) }) }) }),
      insert: (row: Record<string, unknown>) => {
        inserted.push(row);
        return { select: () => ({ single: async () => ({ data: { id: 'lead-1' }, error: null }) }) };
      },
      update: (row: Record<string, unknown>) => {
        if (table === 'leads') updated.push(row);
        return { eq: async () => ({ error: null }) };
      },
      upsert: async () => ({ error: null }),
    }),
  }),
}));

import { POST } from '@/app/api/integration/naveo/leads/route';

const call = (body: Record<string, unknown>) => POST({
  method: 'POST',
  nextUrl: { pathname: '/api/integration/naveo/leads' },
  headers: new Headers({ 'x-naveo-key': 'k' }),
  json: async () => ({ name: 'Owner', email: 'owner@example.test', address: '1 Main St', ...body }),
} as never);

describe('NAVEO seller intake', () => {
  beforeEach(() => {
    inserted.length = 0;
    updated.length = 0;
    candidates.length = 0;
    recordConsent.mockClear();
    recordSellerSignal.mockClear();
  });

  it('does not treat a seller inquiry or rental follow-up permission as marketing consent', async () => {
    const response = await call({ follow_up_consent: true });
    expect(response.status).toBe(201);
    expect(inserted[0]).toMatchObject({ email_opt_in: false, owner_email: 'owner@example.test' });
    expect(inserted[0].email_opt_in_at).toBeUndefined();
    expect(recordConsent).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      purpose: 'estimate_followup', granted: true, email: 'owner@example.test',
    }));
  });

  it('does not change an existing lead’s email preference on another submission', async () => {
    candidates.push({ id: 'existing', address: '1 Main St', owner_email: 'owner@example.test' });
    const response = await call({});
    expect(response.status).toBe(201);
    expect(inserted).toHaveLength(0);
    expect(updated[0]).not.toHaveProperty('email_opt_in');
    expect(recordConsent).not.toHaveBeenCalled();
  });
});
