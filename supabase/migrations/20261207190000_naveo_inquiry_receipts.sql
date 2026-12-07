-- One manually requested acknowledgement per self-submitted NAVEO lead.
-- Reserving before delivery prevents double sends, including after an uncertain provider response.
create table if not exists public.naveo_inquiry_receipts (
  lead_id text primary key references public.leads(id),
  organization_id uuid not null,
  recipient_email text not null,
  requested_by uuid not null,
  status text not null default 'reserved' check (status in ('reserved', 'sent', 'failed')),
  provider_message_id text,
  error text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
alter table public.naveo_inquiry_receipts enable row level security;
