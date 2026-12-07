import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  actor: { organizationId: 'org-1', user: { id: 'user-1' } } as null | { organizationId: string; user: { id: string } },
  lead: {
    id: 'lead-1', organization_id: 'org-1', owner_email: 'owner@example.test',
    lead_source_type: 'self_submitted', opt_in_source: 'naveo_sell_form', is_synthetic: false,
  } as Record<string, unknown> | null,
  doNotContact: false,
  lookupError: null as null | { message: string },
  reserveError: null as null | { code: string },
  saveError: null as null | { message: string },
  insert: vi.fn(),
  update: vi.fn(),
  send: vi.fn(),
}));

vi.mock('@/lib/auth/apiAuthorization', () => ({
  requireLeadAccess: async () => state.actor
    ? { actor: state.actor } : { actor: null, error: 'Forbidden', status: 403 },
}));
vi.mock('@/lib/email/resend', () => ({
  getResendFrom: (brand: string) => `${brand} <sender@example.test>`,
  getResendClient: () => ({ emails: { send: state.send } }),
}));
vi.mock('@/lib/supabaseAdmin', () => ({
  getSupabaseAdmin: () => ({
    from: (table: string) => {
      if (table === 'leads') return {
        select: () => ({ eq: () => ({ eq: () => ({
          maybeSingle: async () => ({ data: state.lead, error: null }),
        }) }) }),
      };
      if (table === 'lead_enrichments') return {
        select: () => ({ eq: () => ({
          maybeSingle: async () => ({ data: { do_not_contact: state.doNotContact }, error: state.lookupError }),
        }) }),
      };
      return {
        insert: async (value: unknown) => { state.insert(value); return { error: state.reserveError }; },
        update: (value: unknown) => { state.update(value); return { eq: async () => ({ error: state.saveError }) }; },
      };
    },
  }),
}));

import { POST } from '@/app/api/naveo/inquiry-receipt/route';

const call = (action: string) => POST({ json: async () => ({ leadId: 'lead-1', action }) } as never);

describe('manual inquiry acknowledgement', () => {
  beforeEach(() => {
    state.actor = { organizationId: 'org-1', user: { id: 'user-1' } };
    state.lead = { id: 'lead-1', organization_id: 'org-1', owner_email: 'owner@example.test', lead_source_type: 'self_submitted', opt_in_source: 'naveo_sell_form', is_synthetic: false };
    state.doNotContact = false;
    state.lookupError = null;
    state.reserveError = null;
    state.saveError = null;
    state.insert.mockClear();
    state.update.mockClear();
    state.send.mockReset().mockResolvedValue({ data: { id: 'provider-1' }, error: null });
  });

  it('previews without reserving or sending', async () => {
    const response = await call('preview');
    expect(await response.json()).toMatchObject({ to: 'owner@example.test', subject: 'Your inquiry to NAVEO Homes' });
    expect(state.insert).not.toHaveBeenCalled();
    expect(state.send).not.toHaveBeenCalled();
  });

  it('sends only the fixed acknowledgement to the recorded address and logs it', async () => {
    const response = await call('send');
    expect(response.status).toBe(200);
    expect(state.insert).toHaveBeenCalledWith(expect.objectContaining({ lead_id: 'lead-1', recipient_email: 'owner@example.test' }));
    expect(state.send).toHaveBeenCalledWith(expect.objectContaining({ to: ['owner@example.test'], subject: 'Your inquiry to NAVEO Homes' }), expect.objectContaining({ idempotencyKey: 'naveo-inquiry-receipt/lead-1' }));
    expect(state.update).toHaveBeenCalledWith(expect.objectContaining({ status: 'sent', provider_message_id: 'provider-1' }));
  });

  it('uses the Stays brand for a Stays owner inquiry', async () => {
    state.lead!.opt_in_source = 'naveo_stays_owner_form';
    const response = await call('preview');
    expect(await response.json()).toMatchObject({ subject: 'Your inquiry to NAVEO Stays' });
    expect(state.send).not.toHaveBeenCalled();
  });

  it('blocks unauthorized, referred, synthetic and do-not-contact leads', async () => {
    state.actor = null;
    expect((await call('send')).status).toBe(403);
    state.actor = { organizationId: 'org-1', user: { id: 'user-1' } };
    state.lead!.lead_source_type = 'sync_imported';
    expect((await call('send')).status).toBe(422);
    state.lead!.lead_source_type = 'self_submitted';
    state.lead!.is_synthetic = true;
    expect((await call('send')).status).toBe(422);
    state.lead!.is_synthetic = false;
    state.doNotContact = true;
    expect((await call('send')).status).toBe(409);
    expect(state.send).not.toHaveBeenCalled();
  });

  it('does not send after a duplicate reservation or a contact check failure', async () => {
    state.reserveError = { code: '23505' };
    expect((await call('send')).status).toBe(409);
    state.reserveError = null;
    state.lookupError = { message: 'unavailable' };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try { expect((await call('send')).status).toBe(500); } finally { log.mockRestore(); }
    expect(state.send).not.toHaveBeenCalled();
  });

  it('records an uncertain provider failure instead of retrying automatically', async () => {
    state.send.mockRejectedValue(new Error('timeout'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try { expect((await call('send')).status).toBe(502); } finally { log.mockRestore(); }
    expect(state.send).toHaveBeenCalledTimes(1);
    expect(state.update).toHaveBeenCalledWith(expect.objectContaining({ status: 'failed' }));
  });

  it('reports an uncertain status if recording a successful delivery fails', async () => {
    state.saveError = { message: 'database unavailable' };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try { expect((await call('send')).status).toBe(500); } finally { log.mockRestore(); }
    expect(state.send).toHaveBeenCalledTimes(1);
  });
});
