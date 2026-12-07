import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  authorized: true,
  error: null as null | { message: string; code?: string },
  rpc: vi.fn(),
}));
vi.mock('@/lib/seller/naveoAccess', () => ({
  naveoSellerAccess: () => state.authorized ? { organizationId: 'org-1', userId: 'user-1' } : null,
}));
vi.mock('@/lib/supabaseAdmin', () => ({
  getSupabaseAdmin: () => ({ rpc: (...args: unknown[]) => { state.rpc(...args); return Promise.resolve({ error: state.error }); } }),
}));

import { POST } from '@/app/api/integration/naveo/contacts/route';

const input = {
  brand: 'stays', submission_id: 'faac7e45-52ba-4ecb-a41d-f43103ac731e',
  name: 'Test', email: 'test@example.test', source: 'Guest waitlist — Stays', marketing_consent: false,
};
const request = (body: unknown) => ({
  method: 'POST', nextUrl: { pathname: '/api/integration/naveo/contacts' },
  headers: new Headers({ 'x-naveo-key': 'key' }), json: async () => body,
} as never);

describe('NAVEO contact intake route', () => {
  beforeEach(() => { state.authorized = true; state.error = null; state.rpc.mockClear(); });
  it('scopes contact writes to the integration organization', async () => {
    expect((await POST(request(input))).status).toBe(200);
    expect(state.rpc).toHaveBeenCalledWith('record_naveo_contact', expect.objectContaining({
      p_org: 'org-1', p_brand: 'stays', p_email: 'test@example.test', p_consent_text: null,
    }));
  });
  it('blocks unauthorized and invalid requests', async () => {
    state.authorized = false;
    expect((await POST(request(input))).status).toBe(401);
    state.authorized = true;
    expect((await POST(request({ ...input, email: 'bad' }))).status).toBe(400);
    expect(state.rpc).not.toHaveBeenCalled();
  });
  it('reports database errors instead of claiming success', async () => {
    state.error = { message: 'unavailable' };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try { expect((await POST(request(input))).status).toBe(503); } finally { log.mockRestore(); }
  });
  it('reports a conflicting retry rather than recording success', async () => {
    state.error = { message: 'submission id already used', code: '23505' };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try { expect((await POST(request(input))).status).toBe(409); } finally { log.mockRestore(); }
  });
});
