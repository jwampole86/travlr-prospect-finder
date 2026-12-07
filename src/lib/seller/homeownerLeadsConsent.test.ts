import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HomeownerReport } from '@/lib/homeownerEstimateTypes';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/masterHomeownerData', () => ({ normalizeLeadFingerprint: () => 'fingerprint' }));
vi.mock('@/lib/homeownerEstimate', () => ({
  parseAddress: () => ({ street: '1 Main St', city: 'Denver', state: 'CO', zip: '80000' }),
}));
vi.mock('@/lib/services/leadScoringService', () => ({ rescoreLeadsByIds: vi.fn().mockResolvedValue(0) }));

import { upsertHomeownerLead } from '@/lib/homeownerLeads';

const written: Record<string, unknown>[] = [];
let existing: Record<string, unknown> | null = null;
const db = {
  from: () => ({
    select: () => ({ eq: () => ({
      limit: () => ({ maybeSingle: async () => ({ data: existing }) }),
      ilike: () => ({ or: () => ({ limit: async () => ({ data: [] }) }) }),
    }) }),
    update: (row: Record<string, unknown>) => {
      written.push(row);
      return { eq: async () => ({ error: null }) };
    },
    insert: async (row: Record<string, unknown>) => { written.push(row); return { error: null }; },
  }),
};

const report = {
  scenarios: [{}, { adr: 100, occupancy: 0.5, grossMonthly: 1000, netMonthly: 700 }],
  longTermRent: 500,
  regulation: { status: 'unknown' },
  basis: 'PROPERTY',
  property: {},
} as HomeownerReport;
const input = {
  address: '1 Main St, Denver, CO',
  report,
  contact: { firstName: 'Test', lastName: 'Owner', email: 'owner@example.test', phone: '' },
  origin: 'estimate_form' as const,
};

describe('homeowner estimate marketing consent', () => {
  beforeEach(() => { written.length = 0; existing = null; });

  it('creates an inquiry without opting in to marketing', async () => {
    await upsertHomeownerLead(db as never, input);
    expect(written[0]).toMatchObject({ email_opt_in: false });
    expect(written[0]).not.toHaveProperty('email_opt_in_at');
  });

  it('preserves the email preference on an existing lead', async () => {
    existing = { id: 'existing', contact_name: 'Test', contact_phone: '', primary_agent_id: null, landing_page_submission: null };
    await upsertHomeownerLead(db as never, input);
    expect(written[0]).not.toHaveProperty('email_opt_in');
    expect(written[0]).not.toHaveProperty('email_opt_in_at');
    expect(written[0]).not.toHaveProperty('opt_in_source');
  });
});
