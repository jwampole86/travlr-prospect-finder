-- Scheduled launch campaign (dual-path email and text sequences), in approval mode: the scheduler decides what is due and writes it to a queue,
-- and a person approves each message before it is sent. Sending stays off until settings.mode is 'approval' AND the launch checklist is complete.
-- All three tables are written only by the server (service role); row-level security is on with no policies, so nothing is readable from the browser.

create table if not exists public.campaign_settings (
  organization_id uuid primary key default public.default_organization_id(),
  -- off: the scheduler does nothing. approval: it queues due messages and a person approves each one.
  mode text not null default 'off' check (mode in ('off', 'approval')),
  sender_name text,
  analysis_request_url text,
  booking_url text,
  postal_address text,
  sms_opt_in_form_live boolean not null default false,
  stop_handling_tested boolean not null default false,
  attorney_reviewed boolean not null default false,
  utm_links_checked boolean not null default false,
  updated_by text,
  updated_at timestamptz not null default now()
);

create table if not exists public.campaign_enrollments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid default public.default_organization_id(),
  lead_id text not null,
  sequence text not null check (sequence in ('seq1', 'seq2', 'seq3')),
  status text not null default 'active' check (status in ('active', 'stopped', 'completed')),
  started_at timestamptz not null default now(),
  -- The confirmed path, for sequence 2 (selects the day-2 email).
  path text check (path is null or path in ('sell_only', 'sell_earn', 'rent_then_list', 'investor_exit')),
  stop_event text,
  stopped_at timestamptz,
  enrolled_by text,
  created_at timestamptz not null default now(),
  unique (lead_id, sequence)
);
create index if not exists campaign_enrollments_active_idx on public.campaign_enrollments (organization_id, status) where status = 'active';

-- One row per step per enrollment: the queue and the permanent log of what was proposed, approved, sent or blocked.
create table if not exists public.campaign_messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid default public.default_organization_id(),
  enrollment_id uuid not null references public.campaign_enrollments(id) on delete cascade,
  lead_id text not null,
  step_id text not null,
  variant text not null check (variant in ('A', 'B', 'C')),
  channel text not null check (channel in ('email', 'sms')),
  campaign_name text not null,
  status text not null default 'pending_approval' check (status in ('pending_approval', 'blocked', 'sent', 'failed', 'skipped')),
  subject text,
  body text,
  -- Why a message is blocked, or why a send failed.
  reasons jsonb not null default '[]'::jsonb,
  due_at timestamptz not null default now(),
  decided_by text,
  decided_at timestamptz,
  sent_at timestamptz,
  provider_message_id text,
  created_at timestamptz not null default now(),
  unique (enrollment_id, step_id)
);
create index if not exists campaign_messages_status_idx on public.campaign_messages (organization_id, status, due_at);
create index if not exists campaign_messages_lead_idx on public.campaign_messages (lead_id);

alter table public.campaign_settings enable row level security;
alter table public.campaign_enrollments enable row level security;
alter table public.campaign_messages enable row level security;

-- Permission for the launch's emails and texts is its own purpose in the consent ledger, so a text is only sent to someone who agreed to these.
alter table public.consent_records drop constraint if exists consent_records_purpose_check;
alter table public.consent_records add constraint consent_records_purpose_check
  check (purpose in ('estimate_followup', 'seller_consultation', 'long_term_management', 'str_management', 'readiness_services', 'partner_sharing', 'dual_path_outreach'));
