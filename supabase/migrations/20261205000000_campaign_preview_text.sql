alter table public.campaign_messages
  add column if not exists preview_text text;
