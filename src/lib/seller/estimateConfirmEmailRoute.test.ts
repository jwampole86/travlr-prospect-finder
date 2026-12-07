import { beforeEach, describe, expect, it, vi } from 'vitest';

const update = vi.fn();
const insert = vi.fn();
let updateError: { message: string } | null = null;

vi.mock('@/lib/estimateTokens', () => ({
  readEmailConfirmToken: () => ({ leadId: 'lead-1', email: 'owner@example.test' }),
}));
vi.mock('@/lib/publicRateLimit', () => ({ allowRequest: () => true, clientIp: () => 'test' }));
vi.mock('@/lib/supabaseAdmin', () => ({
  getSupabaseAdmin: () => ({
    from: (table: string) => table === 'leads' ? {
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: { id: 'lead-1', landing_page_submission: { contact_capture: { email: 'owner@example.test' } } } }),
        }),
      }),
      update: (patch: Record<string, unknown>) => {
        update(patch);
        return { eq: async () => ({ error: updateError }) };
      },
    } : {
      insert: (...args: unknown[]) => { insert(...args); return Promise.resolve({ error: null }); },
    },
  }),
}));

import { POST } from '@/app/api/estimate/confirm-email/route';

const request = () => ({ headers: new Headers(), json: async () => ({ token: 'test' }) } as never);

describe('estimate email confirmation', () => {
  beforeEach(() => { update.mockClear(); insert.mockClear(); updateError = null; });

  it('records receipt without changing marketing permission', async () => {
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(update).toHaveBeenCalledWith(expect.objectContaining({
      landing_page_submission: expect.objectContaining({
        validation: expect.objectContaining({ email_confirmed_via: 'report_link' }),
      }),
    }));
    expect(update.mock.calls[0][0]).not.toHaveProperty('email_opt_in');
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it('reports a database failure instead of claiming confirmation', async () => {
    updateError = { message: 'database unavailable' };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const response = await POST(request());
      expect(response.status).toBe(500);
      expect(insert).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });
});
