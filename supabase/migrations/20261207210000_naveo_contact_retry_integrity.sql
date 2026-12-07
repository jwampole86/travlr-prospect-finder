-- Preserve the exact submitted name separately from the contact's current name.
alter table public.naveo_contact_submissions add column submitted_name text;

create or replace function public.record_naveo_contact(
  p_org uuid, p_brand text, p_submission uuid, p_email text,
  p_name text, p_source text, p_interest text, p_consent_text text
) returns void
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_contact uuid;
  v_existing record;
begin
  if p_org is null or p_submission is null
    or p_brand is null or p_brand not in ('homes', 'stays')
    or p_email is null or p_email <> lower(p_email)
    or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or length(p_email) > 254
    or p_source is null or length(trim(p_source)) = 0 or length(p_source) > 100 then
    raise exception 'invalid contact' using errcode = '22023';
  end if;

  -- Serialize retries before checking for an existing submission, including
  -- concurrent retries for different email addresses.
  perform pg_advisory_xact_lock(hashtextextended(p_org::text || ':' || p_brand || ':' || p_submission::text, 0));

  select c.email, s.submitted_name, s.source, s.interest, s.consent_text
    into v_existing
  from naveo_contact_submissions s join naveo_contacts c on c.id = s.contact_id
  where s.organization_id = p_org and s.brand = p_brand and s.submission_id = p_submission;
  if found then
    if v_existing.email is distinct from p_email
      or v_existing.submitted_name is distinct from p_name
      or v_existing.source is distinct from p_source
      or v_existing.interest is distinct from p_interest
      or v_existing.consent_text is distinct from p_consent_text then
      raise exception 'submission id already used for a different request' using errcode = '23505';
    end if;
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
    (organization_id, brand, submission_id, contact_id, submitted_name, source, interest, consent_text)
  values (p_org, p_brand, p_submission, v_contact, p_name, p_source, p_interest, p_consent_text);
end;
$$;
