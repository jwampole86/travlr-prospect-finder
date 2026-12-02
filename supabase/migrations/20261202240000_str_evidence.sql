-- Evidence that a property already runs as a short-term rental, found by an AI web search (Anthropic) and kept with the sources it cited so a
-- person can check them. Shape: src/lib/dualAnalysis/strEvidence.ts. Only operating / likely_operating count as Investor exit candidates.
alter table public.leads add column if not exists str_evidence jsonb;
do $$ begin
  alter table public.leads add constraint leads_str_evidence_object check (str_evidence is null or jsonb_typeof(str_evidence) = 'object');
exception when duplicate_object then null; end $$;
create index if not exists leads_str_evidence_verdict_idx on public.leads ((str_evidence ->> 'verdict')) where str_evidence is not null;

create or replace function public.get_dual_path_counts(p_state text default 'all')
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'sell_earn', count(*) filter (where l.dual_path = 'sell_earn'),
    'rent_then_list', count(*) filter (where l.dual_path = 'rent_then_list'),
    'sell_only', count(*) filter (where l.dual_path = 'sell_only'),
    'investor_exit', count(*) filter (where l.dual_path = 'investor_exit'),
    'awaiting_review', count(*) filter (where l.dual_analysis is not null and l.dual_path is null),
    'screened_sell_only', count(*) filter (where l.dual_path is null and l.regulation_status = 'Prohibited'),
    'screened_sell_earn', count(*) filter (where l.dual_path is null and l.regulation_status = 'Allowed' and l.estimated_net_monthly > 0),
    'screened_investor_exit', count(*) filter (
      where l.dual_path is null
        and l.regulation_status is distinct from 'Prohibited'
        and (
          (l.existing_platforms is not null and cardinality(l.existing_platforms) > 0)
          or (l.str_evidence ->> 'verdict') in ('operating', 'likely_operating')
          or (
            jsonb_typeof(l.income_history -> 'months') = 'number'
            and (l.income_history ->> 'months')::numeric >= 6
            and (
              (jsonb_typeof(l.income_history -> 'netIncome') = 'number' and (l.income_history ->> 'netIncome')::numeric > 0)
              or (jsonb_typeof(l.income_history -> 'annualRevenue') = 'number' and (l.income_history ->> 'annualRevenue')::numeric > 0)
            )
          )
        )
    ),
    'income_bands', jsonb_build_object(
      'lt_20k', count(*) filter (where l.airdna_annual_revenue > 0 and l.airdna_annual_revenue < 20000),
      '20_40k', count(*) filter (where l.airdna_annual_revenue >= 20000 and l.airdna_annual_revenue < 40000),
      '40_80k', count(*) filter (where l.airdna_annual_revenue >= 40000 and l.airdna_annual_revenue < 80000),
      '80_150k', count(*) filter (where l.airdna_annual_revenue >= 80000 and l.airdna_annual_revenue < 150000),
      '150k_plus', count(*) filter (where l.airdna_annual_revenue >= 150000)
    )
  )
  from public.leads l
  where l.is_synthetic is not true
    and (p_state is null or p_state in ('all', '') or l.state = p_state);
$$;

revoke all on function public.get_dual_path_counts(text) from public, anon;
grant execute on function public.get_dual_path_counts(text) to authenticated;
