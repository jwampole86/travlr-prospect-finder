-- Dual analysis on the lead: an independent sale analysis and a temporary-rental analysis, the suggested path, and the person who confirmed it.
-- The full record is one jsonb document (shape: src/lib/dualAnalysis/leadDualAnalysis.ts) so the assumptions shown in a message can be replayed.
-- Columns live on leads so the existing row-level security ("agents see assigned leads") applies unchanged.
-- dual_path is the CONFIRMED path (the suggestion after human review, or an override); it stays null until a person reviews the analysis.
-- Campaigns that quote dual-analysis numbers only send to leads where dual_path_reviewed_at is set.
alter table public.leads add column if not exists dual_analysis jsonb;
alter table public.leads add column if not exists dual_path text;
alter table public.leads add column if not exists dual_path_reviewed_at timestamptz;
alter table public.leads add column if not exists dual_path_reviewed_by text;

do $$ begin
  alter table public.leads add constraint leads_dual_path_valid
    check (dual_path is null or dual_path in ('sell_only', 'sell_earn', 'rent_then_list', 'investor_exit'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.leads add constraint leads_dual_analysis_object
    check (dual_analysis is null or jsonb_typeof(dual_analysis) = 'object');
exception when duplicate_object then null; end $$;
-- A confirmed path always comes with who confirmed it and an analysis to point at.
do $$ begin
  alter table public.leads add constraint leads_dual_path_reviewed
    check (dual_path is null or (dual_path_reviewed_at is not null and dual_path_reviewed_by is not null and dual_analysis is not null));
exception when duplicate_object then null; end $$;

create index if not exists leads_dual_path_idx on public.leads (dual_path) where dual_path is not null;
