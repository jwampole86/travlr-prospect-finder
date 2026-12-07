import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  actor: { organizationId: 'org-1' } as { organizationId: string | null } | null,
  filters: [] as Array<[string, string]>,
  error: null as null | { message: string },
}));
vi.mock('@/lib/auth/apiAuthorization', () => ({
  requireAdminActor: async () => state.actor ? { actor: state.actor } : { actor: null, error: 'Forbidden', status: 403 },
}));
vi.mock('@/lib/supabaseAdmin', () => ({
  getSupabaseAdmin: () => ({
    from: () => ({
      select: () => {
        const query = {
          eq: (field: string, value: string) => { state.filters.push([field, value]); return query; },
          order: () => ({ limit: async () => ({ data: [], error: state.error }) }),
        };
        return query;
      },
    }),
  }),
}));
import { GET } from '@/app/api/campaigns/naveo-audiences/route';
const request = (brand: string) => ({ nextUrl: { searchParams: new URLSearchParams({ brand }) } } as never);

describe('NAVEO audience access', () => {
  beforeEach(() => { state.actor = { organizationId: 'org-1' }; state.filters.length = 0; state.error = null; });
  it('requires an admin and a valid brand', async () => {
    state.actor = null;
    expect((await GET(request('homes'))).status).toBe(403);
    state.actor = { organizationId: null };
    expect((await GET(request('homes'))).status).toBe(403);
    state.actor = { organizationId: 'org-1' };
    expect((await GET(request('other'))).status).toBe(400);
  });
  it('filters by organization and audience', async () => {
    expect((await GET(request('stays'))).status).toBe(200);
    expect(state.filters).toEqual([['organization_id', 'org-1'], ['brand', 'stays']]);
  });
  it('reports storage errors', async () => {
    state.error = { message: 'database unavailable' };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try { expect((await GET(request('homes'))).status).toBe(500); } finally { log.mockRestore(); }
  });
});
