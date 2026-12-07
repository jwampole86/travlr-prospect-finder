-- These intake sources recorded marketing opt-in merely because an inquiry was submitted.
-- Conservatively remove that flag, retaining an audit snapshot for staff to review any
-- independently documented consent. This does not import anyone into a marketing list.
create table if not exists public.naveo_implicit_email_consent_review (
  lead_id text primary key,
  organization_id uuid,
  previous_source text not null,
  previous_opt_in_at timestamptz,
  corrected_at timestamptz not null default now()
);

alter table public.naveo_implicit_email_consent_review enable row level security;

with affected as (
  update public.leads
  set email_opt_in = false
  where email_opt_in is true
    and opt_in_source in ('naveo_sell_form', 'naveo_stays_owner_form', 'estimate_landing_page')
  returning id, organization_id, opt_in_source, email_opt_in_at
)
insert into public.naveo_implicit_email_consent_review
  (lead_id, organization_id, previous_source, previous_opt_in_at)
select id, organization_id, opt_in_source, email_opt_in_at from affected
on conflict (lead_id) do nothing;
