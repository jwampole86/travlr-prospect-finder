-- Separate CRM audiences. Pending consent is not permission for any existing
-- lead-based campaign; no campaign sender reads these tables.
create table public.naveo_contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  brand text not null check (brand in ('homes', 'stays')),
  email text not null check (email = lower(email)),
  name text,
  marketing_status text not null default 'not_subscribed'
    check (marketing_status in ('not_subscribed', 'pending', 'subscribed', 'unsubscribed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, brand, email)
);

create table public.naveo_contact_submissions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  brand text not null check (brand in ('homes', 'stays')),
  submission_id uuid not null,
  contact_id uuid not null references public.naveo_contacts(id),
  source text not null,
  interest text,
  consent_text text,
  submitted_at timestamptz not null default now(),
  unique (organization_id, brand, submission_id)
);

alter table public.naveo_contacts enable row level security;
alter table public.naveo_contact_submissions enable row level security;

create function public.record_naveo_contact(
  p_org uuid, p_brand text, p_submission uuid, p_email text,
  p_name text, p_source text, p_interest text, p_consent_text text
) returns void
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_contact uuid;
  v_existing_email text;
begin
  if p_brand not in ('homes', 'stays') or p_email <> lower(p_email)
    or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or length(p_email) > 254 or length(p_source) > 100 then
    raise exception 'invalid contact';
  end if;

  select c.email into v_existing_email
  from naveo_contact_submissions s join naveo_contacts c on c.id = s.contact_id
  where s.organization_id = p_org and s.brand = p_brand and s.submission_id = p_submission;
  if found then
    if v_existing_email <> p_email then raise exception 'submission id already used'; end if;
    return;
  end if;

  insert into naveo_contacts (organization_id, brand, email, name, marketing_status)
  values (p_org, p_brand, p_email, p_name, case when p_consent_text is not null then 'pending' else 'not_subscribed' end)
  on conflict (organization_id, brand, email) do update
  set name = coalesce(excluded.name, naveo_contacts.name),
      marketing_status = case
        when naveo_contacts.marketing_status = 'not_subscribed' and p_consent_text is not null then 'pending'
        else naveo_contacts.marketing_status
      end,
      updated_at = now()
  returning id into v_contact;

  insert into naveo_contact_submissions
    (organization_id, brand, submission_id, contact_id, source, interest, consent_text)
  values (p_org, p_brand, p_submission, v_contact, p_source, p_interest, p_consent_text);
end;
$$;
revoke all on function public.record_naveo_contact(uuid, text, uuid, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_naveo_contact(uuid, text, uuid, text, text, text, text, text) to service_role;
