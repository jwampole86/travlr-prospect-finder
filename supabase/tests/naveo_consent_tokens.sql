do $$
declare
  org uuid := 'b11e8d92-31c9-4c62-9cae-381fa0429bbc';
  first_submission uuid := '3d027a1b-1c0b-40cb-91ba-5b34113679d8';
  second_submission uuid := '33a4aa91-9211-4336-80fc-f6a07bbc1220';
  contact uuid;
begin
  perform public.record_naveo_contact(org, 'stays', first_submission, 'consent-test@example.invalid', null, 'test', null, 'permission');
  select id into strict contact from public.naveo_contacts
    where organization_id = org and brand = 'stays' and email = 'consent-test@example.invalid';
  perform public.record_naveo_contact(org, 'homes', first_submission, 'consent-test@example.invalid', null, 'test', null, null);
  begin
    perform public.issue_naveo_confirmation(org, 'homes', first_submission, repeat('f', 64));
    raise exception 'unchecked submission was accepted';
  exception when invalid_parameter_value then null;
  end;
  perform public.issue_naveo_confirmation(org, 'stays', first_submission, repeat('a', 64));
  update public.naveo_consent_tokens set expires_at = clock_timestamp() - interval '1 second' where token_hash = repeat('a', 64);
  if public.apply_naveo_consent_token(repeat('a', 64), 'confirm') then raise exception 'expired confirmation worked'; end if;
  perform public.issue_naveo_confirmation(org, 'stays', first_submission, repeat('b', 64));
  if public.apply_naveo_consent_token(repeat('a', 64), 'confirm') then raise exception 'replaced token worked'; end if;
  if not public.apply_naveo_consent_token(repeat('b', 64), 'confirm') then raise exception 'confirmation failed'; end if;
  if public.apply_naveo_consent_token(repeat('b', 64), 'confirm') then raise exception 'confirmation was reusable'; end if;
  perform public.issue_naveo_unsubscribe_token(org, 'stays', contact, repeat('c', 64));
  if not public.apply_naveo_consent_token(repeat('c', 64), 'unsubscribe') then raise exception 'unsubscribe failed'; end if;
  if (select marketing_status from public.naveo_contacts where id = contact) <> 'unsubscribed' then raise exception 'unsubscribe not saved'; end if;
  if (select marketing_status from public.naveo_contacts where organization_id = org and brand = 'homes' and email = 'consent-test@example.invalid') <> 'not_subscribed' then raise exception 'other brand changed'; end if;
  begin
    perform public.issue_naveo_confirmation(org, 'stays', first_submission, repeat('d', 64));
    raise exception 'old consent was accepted after unsubscribe';
  exception when invalid_parameter_value then null;
  end;
  perform public.record_naveo_contact(org, 'stays', second_submission, 'consent-test@example.invalid', null, 'test', null, 'permission');
  if (select marketing_status from public.naveo_contacts where id = contact) <> 'unsubscribed' then raise exception 'submission alone resubscribed'; end if;
  perform public.issue_naveo_confirmation(org, 'stays', second_submission, repeat('d', 64));
  if not public.apply_naveo_consent_token(repeat('c', 64), 'unsubscribe') then raise exception 'old unsubscribe link failed'; end if;
  if public.apply_naveo_consent_token(repeat('d', 64), 'confirm') then raise exception 'unsubscribe did not invalidate confirmation'; end if;
  perform public.record_naveo_contact(org, 'stays', '43a4aa91-9211-4336-80fc-f6a07bbc1220', 'consent-test@example.invalid', null, 'test', null, 'permission');
  perform public.issue_naveo_confirmation(org, 'stays', '43a4aa91-9211-4336-80fc-f6a07bbc1220', repeat('e', 64));
  if not public.apply_naveo_consent_token(repeat('e', 64), 'confirm') then raise exception 'confirmed resubscription failed'; end if;
  if (select marketing_status from public.naveo_contacts where id = contact) <> 'subscribed' then raise exception 'confirmation not saved'; end if;
end
$$;
