import { describe, expect, it } from 'vitest';
import { resolveEmail, tracedEmails, type AudienceLeadRow } from './campaignAudience';

const traced = (over: Partial<AudienceLeadRow> & { matchType?: string; confidence?: string; emails?: unknown } = {}): AudienceLeadRow => {
  const { matchType = 'CURRENT_RESIDENT', confidence = 'MEDIUM', emails = ['dana@example.com'], ...rest } = over;
  return { owner_email: null, verified_owner: false, ownership_record_verified: false, skip_trace_result: { confidence, primary: { matchType, emails } }, ...rest };
};

describe('resolveEmail', () => {
  it('always uses an email recorded on the lead', () => {
    expect(resolveEmail({ owner_email: ' dana@example.com ' }, 'verified_owners')).toEqual({ email: 'dana@example.com', source: 'owner_email' });
  });

  it('ignores an owner_email that is not an address', () => {
    expect(resolveEmail({ owner_email: 'n/a' }, 'verified_owners')).toEqual({ email: null, reason: 'no_email' });
  });

  it('uses a traced email only for a verified owner under the safe policy', () => {
    expect(resolveEmail(traced({ verified_owner: true }), 'verified_owners')).toEqual({ email: 'dana@example.com', source: 'skip_trace' });
    expect(resolveEmail(traced({ ownership_record_verified: true }), 'verified_owners')).toMatchObject({ source: 'skip_trace' });
    expect(resolveEmail(traced(), 'verified_owners')).toEqual({ email: null, reason: 'owner_not_verified' });
  });

  it('lets the broader policy use current residents at medium or high confidence only', () => {
    expect(resolveEmail(traced(), 'current_residents')).toMatchObject({ email: 'dana@example.com' });
    expect(resolveEmail(traced({ confidence: 'HIGH' }), 'current_residents')).toMatchObject({ email: 'dana@example.com' });
    expect(resolveEmail(traced({ confidence: 'LOW' }), 'current_residents')).toEqual({ email: null, reason: 'low_confidence_match' });
  });

  it('never uses a previous resident, whatever the policy', () => {
    expect(resolveEmail(traced({ matchType: 'PREVIOUS_RESIDENT', confidence: 'HIGH' }), 'current_residents')).toEqual({ email: null, reason: 'low_confidence_match' });
    expect(resolveEmail(traced({ matchType: 'PREVIOUS_RESIDENT' }), 'verified_owners')).toEqual({ email: null, reason: 'owner_not_verified' });
  });

  it('reports no email when the trace found none or returned junk', () => {
    expect(resolveEmail(traced({ emails: [] }), 'current_residents')).toEqual({ email: null, reason: 'no_email' });
    expect(resolveEmail(traced({ emails: ['not an email', 5, null] }), 'current_residents')).toEqual({ email: null, reason: 'no_email' });
    expect(resolveEmail({}, 'current_residents')).toEqual({ email: null, reason: 'no_email' });
  });

  it('takes the first valid traced address and ignores malformed ones', () => {
    expect(tracedEmails(traced({ emails: ['junk', ' a@b.co ', 'c@d.co'] }))).toEqual(['a@b.co', 'c@d.co']);
  });

  it('reads the match type and confidence from the top level too', () => {
    const row: AudienceLeadRow = { skip_trace_result: { confidence: 'MEDIUM', matchType: 'CURRENT_RESIDENT', primary: { emails: ['dana@example.com'] } } };
    expect(resolveEmail(row, 'current_residents')).toMatchObject({ email: 'dana@example.com' });
  });
});
