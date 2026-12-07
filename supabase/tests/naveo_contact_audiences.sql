do $$
declare
  org uuid := 'b11e8d92-31c9-4c62-9cae-381fa0429bbc';
  a uuid := 'd8027a1b-1c0b-40cb-91ba-5b34113679d8';
  b uuid := '83a4aa91-9211-4336-80fc-f6a07bbc1220';
  c uuid := '5bfe24b3-c910-499a-8a5e-2b797eb8cff8';
  actual text;
begin
  perform public.record_naveo_contact(org, 'homes', a, 'test@example.invalid', 'Test', 'test', null, null);
  select marketing_status into strict actual from public.naveo_contacts where organization_id = org and brand = 'homes' and email = 'test@example.invalid';
  if actual <> 'not_subscribed' then raise exception 'unchecked consent was subscribed'; end if;

  perform public.record_naveo_contact(org, 'stays', a, 'test@example.invalid', 'Test', 'test', null, 'permission');
  select marketing_status into strict actual from public.naveo_contacts where organization_id = org and brand = 'stays' and email = 'test@example.invalid';
  if actual <> 'pending' then raise exception 'explicit opt-in is not pending'; end if;
  perform public.record_naveo_contact(org, 'stays', a, 'test@example.invalid', 'Test', 'test', null, 'permission');
  if (select count(*) from public.naveo_contact_submissions where organization_id = org and brand = 'stays') <> 1 then
    raise exception 'retry created duplicate submission';
  end if;
  begin
    perform public.record_naveo_contact(org, 'stays', a, 'test@example.invalid', 'Test', 'test', null, null);
    raise exception 'changed consent was accepted on retry';
  exception when unique_violation then null;
  end;
  begin
    perform public.record_naveo_contact(org, 'stays', a, 'test@example.invalid', 'Test', 'other source', null, 'permission');
    raise exception 'changed source was accepted on retry';
  exception when unique_violation then null;
  end;
  begin
    perform public.record_naveo_contact(org, 'stays', a, 'other@example.invalid', 'Test', 'test', null, 'permission');
    raise exception 'changed email was accepted on retry';
  exception when unique_violation then null;
  end;
  begin
    perform public.record_naveo_contact(org, 'stays', a, 'test@example.invalid', 'Other name', 'test', null, 'permission');
    raise exception 'changed name was accepted on retry';
  exception when unique_violation then null;
  end;
  begin
    perform public.record_naveo_contact(org, 'stays', a, 'test@example.invalid', 'Test', 'test', 'other interest', 'permission');
    raise exception 'changed interest was accepted on retry';
  exception when unique_violation then null;
  end;

  update public.naveo_contacts set marketing_status = 'unsubscribed' where organization_id = org and brand = 'stays';
  perform public.record_naveo_contact(org, 'stays', b, 'test@example.invalid', 'Test', 'test', null, 'permission');
  select marketing_status into strict actual from public.naveo_contacts where organization_id = org and brand = 'stays';
  if actual <> 'unsubscribed' then raise exception 'repeat submission overrode unsubscribe'; end if;
  select marketing_status into strict actual from public.naveo_contacts where organization_id = org and brand = 'homes';
  if actual <> 'not_subscribed' then raise exception 'brand subscriptions were not independent'; end if;

  perform public.record_naveo_contact(org, 'homes', c, 'test@example.invalid', 'Test', 'test', null, 'permission');
  select marketing_status into strict actual from public.naveo_contacts where organization_id = org and brand = 'homes';
  if actual <> 'pending' then raise exception 'new consent did not become pending'; end if;
end
$$;
