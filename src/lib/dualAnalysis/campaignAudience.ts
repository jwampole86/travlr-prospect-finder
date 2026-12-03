/**
 * Which email address the campaign may use for a lead, and why not when it cannot. Mirrors campaign_trace_emails_ok in the database (the SQL
 * picks and counts; this decides for one lead). Skip tracing stores a person's emails in skip_trace_result.primary.emails, and most matches are a
 * current or previous resident, not a confirmed owner, so a traced email is only used when the audience policy allows it.
 */

export type AudiencePolicy = 'verified_owners' | 'current_residents';

export interface AudienceLeadRow {
  owner_email?: string | null;
  verified_owner?: boolean | null;
  ownership_record_verified?: boolean | null;
  skip_trace_result?: { confidence?: string | null; matchType?: string | null; primary?: { emails?: unknown; matchType?: string | null; confidence?: string | null } | null } | null;
}

export type EmailChoice =
  | { email: string; source: 'owner_email' | 'skip_trace' }
  | { email: null; reason: 'no_email' | 'owner_not_verified' | 'low_confidence_match' };

export const AUDIENCE_POLICY_LABELS: Record<AudiencePolicy, string> = {
  verified_owners: 'Verified owners only (safest)',
  current_residents: 'Verified owners, plus current residents matched at medium or high confidence',
};

export const EMAIL_REASON_TEXT: Record<'no_email' | 'owner_not_verified' | 'low_confidence_match', string> = {
  no_email: 'No email address',
  owner_not_verified: 'A skip-trace email exists, but the owner is not verified (audience policy)',
  low_confidence_match: 'A skip-trace email exists, but it is a previous resident or a low-confidence match',
};

const looksLikeEmail = (v: unknown): v is string => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export function tracedEmails(row: AudienceLeadRow): string[] {
  const list = row.skip_trace_result?.primary?.emails;
  return Array.isArray(list) ? list.filter(looksLikeEmail).map((e) => e.trim()) : [];
}

export function resolveEmail(row: AudienceLeadRow, policy: AudiencePolicy): EmailChoice {
  const own = row.owner_email?.trim();
  if (own && looksLikeEmail(own)) return { email: own, source: 'owner_email' };
  const traced = tracedEmails(row);
  if (traced.length === 0) return { email: null, reason: 'no_email' };
  if (row.verified_owner === true || row.ownership_record_verified === true) return { email: traced[0], source: 'skip_trace' };
  const match = row.skip_trace_result?.primary?.matchType ?? row.skip_trace_result?.matchType;
  const confidence = row.skip_trace_result?.confidence ?? row.skip_trace_result?.primary?.confidence;
  if (policy === 'current_residents' && match === 'CURRENT_RESIDENT' && (confidence === 'MEDIUM' || confidence === 'HIGH')) return { email: traced[0], source: 'skip_trace' };
  return { email: null, reason: policy === 'current_residents' ? 'low_confidence_match' : 'owner_not_verified' };
}
