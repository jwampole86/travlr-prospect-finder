-- Launch readiness for the scheduled campaign: an audience policy, daily send caps, one definition of "emailable", and the counts that show
-- whether a big send can happen.
--
-- Skip tracing stores a person's emails inside leads.skip_trace_result (primary.emails). They are NOT copied to owner_email, and most are a
-- "current resident" or "previous resident" match rather than a confirmed owner, so the campaign only uses one when the policy allows:
--   verified_owners    owner_email, or a skip-trace email on a lead whose owner is verified (the default; the safe choice)
--   current_residents  the above, plus a skip-trace email for a current resident at medium or high confidence
-- Previous residents and low-confidence matches are never used.

alter table public.campaign_settings add column if not exists audience_policy text not null default 'verified_owners' check (audience_policy in ('verified_owners', 'current_residents'));
alter table public.campaign_settings add column if not exists daily_email_cap integer not null default 100 check (daily_email_cap >= 0);
alter table public.campaign_settings add column if not exists daily_sms_cap integer not null default 50 check (daily_sms_cap >= 0);

-- The skip-trace email list for a lead, and whether the lead passes the owner gate for a policy.
create or replace function public.campaign_trace_emails_ok(l public.leads, p_policy text)
returns boolean language sql immutable as $$
  select jsonb_array_length(coalesce(l.skip_trace_result->'primary'->'emails', '[]'::jsonb)) > 0
    and (
      l.verified_owner is true or l.ownership_record_verified is true
      or (
        p_policy = 'current_residents'
        and coalesce(l.skip_trace_result->'primary'->>'matchType', l.skip_trace_result->>'matchType') = 'CURRENT_RESIDENT'
        and coalesce(l.skip_trace_result->>'confidence', l.skip_trace_result->'primary'->>'confidence') in ('MEDIUM', 'HIGH')
      )
    );
$$;

-- Counts for the Launch Sequences readiness panel. Counts only; no addresses or contact details leave the database.
create or replace function public.campaign_audience_counts(p_policy text default 'verified_owners')
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'leads', count(*),
    'owner_email', count(*) filter (where nullif(btrim(l.owner_email), '') is not null),
    'skip_trace_email', count(*) filter (where jsonb_array_length(coalesce(l.skip_trace_result->'primary'->'emails', '[]'::jsonb)) > 0),
    'skip_trace_email_verified_owner', count(*) filter (where jsonb_array_length(coalesce(l.skip_trace_result->'primary'->'emails', '[]'::jsonb)) > 0 and (l.verified_owner is true or l.ownership_record_verified is true)),
    'skip_trace_email_current_resident', count(*) filter (where jsonb_array_length(coalesce(l.skip_trace_result->'primary'->'emails', '[]'::jsonb)) > 0 and coalesce(l.skip_trace_result->'primary'->>'matchType', l.skip_trace_result->>'matchType') = 'CURRENT_RESIDENT' and coalesce(l.skip_trace_result->>'confidence', l.skip_trace_result->'primary'->>'confidence') in ('MEDIUM', 'HIGH')),
    'emailable_now', count(*) filter (where l.email_opt_in is distinct from false and (nullif(btrim(l.owner_email), '') is not null or public.campaign_trace_emails_ok(l, p_policy))),
    'emailable_new_leads', count(*) filter (where l.email_opt_in is distinct from false and l.dual_path is null and l.outreach_status = 'NOT_CONTACTED' and (nullif(btrim(l.owner_email), '') is not null or public.campaign_trace_emails_ok(l, p_policy))),
    'unsubscribed', count(*) filter (where l.email_opt_in is false),
    'with_phone', count(*) filter (where nullif(btrim(l.contact_phone), '') is not null),
    'confirmed_analyses', count(*) filter (where l.dual_path is not null),
    'drafts_awaiting_review', count(*) filter (where l.dual_analysis is not null and l.dual_path is null),
    'sms_consented', (select count(distinct c.lead_id) from public.consent_records c where c.purpose = 'dual_path_outreach' and c.granted and 'sms' = any(c.channels)
                      and not exists (select 1 from public.consent_records r where r.lead_id = c.lead_id and r.purpose = 'dual_path_outreach' and r.created_at > c.created_at and not r.granted))
  )
  from public.leads l
  where l.is_synthetic is not true;
$$;

-- The best leads to enroll, with the same emailable rule as the counts above.
create or replace function public.campaign_pick_leads(p_sequence text, p_limit integer, p_state text default null, p_policy text default 'verified_owners')
returns table(lead_id text) language sql stable security definer set search_path = public as $$
  select l.id::text
  from public.leads l
  where l.is_synthetic is not true
    and l.email_opt_in is distinct from false
    and (nullif(btrim(l.owner_email), '') is not null or public.campaign_trace_emails_ok(l, p_policy))
    and (case when p_sequence = 'seq1' then l.dual_path is null and l.outreach_status = 'NOT_CONTACTED' else l.dual_path is not null end)
    and (p_state is null or p_state = '' or l.state = upper(p_state))
    and not exists (select 1 from public.campaign_enrollments e where e.lead_id = l.id::text and e.sequence = p_sequence)
    and not exists (select 1 from public.lead_enrichments en where en.lead_id = l.id and en.do_not_contact is true)
  order by l.prospect_score desc nulls last
  limit greatest(1, least(p_limit, 500));
$$;

revoke all on function public.campaign_audience_counts(text) from public, anon, authenticated;
revoke all on function public.campaign_pick_leads(text, integer, text, text) from public, anon, authenticated;
grant execute on function public.campaign_audience_counts(text) to service_role;
grant execute on function public.campaign_pick_leads(text, integer, text, text) to service_role;
