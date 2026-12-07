alter table public.naveo_contacts
  add column confirmed_at timestamptz,
  add column unsubscribed_at timestamptz;

alter table public.naveo_contact_submissions
  alter column submitted_at set default clock_timestamp();

create table public.naveo_consent_tokens (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references public.naveo_contacts(id),
  submission_id uuid references public.naveo_contact_submissions(id),
  purpose text not null check (purpose in ('confirm', 'unsubscribe')),
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  invalidated_at timestamptz,
  created_at timestamptz not null default clock_timestamp(),
  check ((purpose = 'confirm' and submission_id is not null) or
         (purpose = 'unsubscribe' and submission_id is null))
);
create index naveo_consent_tokens_contact on public.naveo_consent_tokens(contact_id);
alter table public.naveo_consent_tokens enable row level security;
revoke all on public.naveo_consent_tokens from public, anon, authenticated;
grant select, insert, update on public.naveo_consent_tokens to service_role;

create function public.issue_naveo_confirmation(
  p_org uuid, p_brand text, p_submission uuid, p_hash text
) returns uuid
language plpgsql set search_path = public, pg_temp as $$
declare
  v_contact naveo_contacts%rowtype;
  v_submission naveo_contact_submissions%rowtype;
  v_id uuid;
begin
  select * into v_submission from naveo_contact_submissions
    where organization_id = p_org and brand = p_brand and submission_id = p_submission;
  if not found or v_submission.consent_text is null then
    raise exception 'explicit consent submission required' using errcode = '22023';
  end if;
  select * into strict v_contact from naveo_contacts where id = v_submission.contact_id for update;
  if v_contact.organization_id <> p_org or v_contact.brand <> p_brand
    or v_contact.marketing_status = 'subscribed'
    or (v_contact.marketing_status = 'unsubscribed' and v_contact.unsubscribed_at is null)
    or (v_contact.unsubscribed_at is not null and v_submission.submitted_at <= v_contact.unsubscribed_at) then
    raise exception 'submission not eligible for confirmation' using errcode = '22023';
  end if;
  update naveo_consent_tokens set invalidated_at = clock_timestamp()
    where contact_id = v_contact.id and purpose = 'confirm' and consumed_at is null and invalidated_at is null;
  insert into naveo_consent_tokens (contact_id, submission_id, purpose, token_hash, expires_at)
    values (v_contact.id, v_submission.id, 'confirm', p_hash, clock_timestamp() + interval '48 hours')
    returning id into v_id;
  return v_id;
end;
$$;

create function public.issue_naveo_unsubscribe_token(
  p_org uuid, p_brand text, p_contact uuid, p_hash text
) returns uuid
language plpgsql set search_path = public, pg_temp as $$
declare v_id uuid;
begin
  perform 1 from naveo_contacts
    where id = p_contact and organization_id = p_org and brand = p_brand for update;
  if not found then raise exception 'contact not found' using errcode = '22023'; end if;
  insert into naveo_consent_tokens (contact_id, purpose, token_hash, expires_at)
    values (p_contact, 'unsubscribe', p_hash, 'infinity')
    returning id into v_id;
  return v_id;
end;
$$;

create function public.apply_naveo_consent_token(p_hash text, p_purpose text)
returns boolean language plpgsql set search_path = public, pg_temp as $$
declare
  v_token naveo_consent_tokens%rowtype;
  v_contact naveo_contacts%rowtype;
  v_submission naveo_contact_submissions%rowtype;
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$'
    or p_purpose is null or p_purpose not in ('confirm', 'unsubscribe') then
    return false;
  end if;
  select * into v_token from naveo_consent_tokens where token_hash = p_hash and purpose = p_purpose;
  if not found then return false; end if;
  select * into strict v_contact from naveo_contacts where id = v_token.contact_id for update;
  select * into strict v_token from naveo_consent_tokens where id = v_token.id for update;
  if v_token.invalidated_at is not null or v_token.expires_at <= clock_timestamp() then return false; end if;

  if p_purpose = 'unsubscribe' then
    update naveo_contacts set marketing_status = 'unsubscribed',
      unsubscribed_at = clock_timestamp(), updated_at = clock_timestamp() where id = v_contact.id;
    update naveo_consent_tokens set invalidated_at = clock_timestamp()
      where contact_id = v_contact.id and purpose = 'confirm' and invalidated_at is null and consumed_at is null;
    return true;
  end if;

  if v_token.consumed_at is not null then return false; end if;
  select * into strict v_submission from naveo_contact_submissions where id = v_token.submission_id;
  if v_submission.consent_text is null
    or (v_contact.marketing_status = 'unsubscribed' and v_contact.unsubscribed_at is null)
    or (v_contact.unsubscribed_at is not null and v_submission.submitted_at <= v_contact.unsubscribed_at) then
    return false;
  end if;
  update naveo_consent_tokens set consumed_at = clock_timestamp() where id = v_token.id;
  update naveo_contacts set marketing_status = 'subscribed',
    confirmed_at = clock_timestamp(), updated_at = clock_timestamp() where id = v_contact.id;
  return true;
end;
$$;

revoke all on function public.issue_naveo_confirmation(uuid, text, uuid, text) from public, anon, authenticated;
revoke all on function public.issue_naveo_unsubscribe_token(uuid, text, uuid, text) from public, anon, authenticated;
revoke all on function public.apply_naveo_consent_token(text, text) from public, anon, authenticated;
grant execute on function public.issue_naveo_confirmation(uuid, text, uuid, text) to service_role;
grant execute on function public.issue_naveo_unsubscribe_token(uuid, text, uuid, text) to service_role;
grant execute on function public.apply_naveo_consent_token(text, text) to service_role;
