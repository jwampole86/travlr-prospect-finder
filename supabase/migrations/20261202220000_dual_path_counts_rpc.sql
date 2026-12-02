-- Dashboard dual-path counts as one aggregate call. Like get_canonical_kpi_counts it runs with the owner's rights, so every signed-in user
-- gets the same totals regardless of row-level security on leads (plain count queries from the browser are cut down by it, which showed 0).
-- Returns only counts. Confirmed paths are leads a person has reviewed; "screened" is a first pass over data every lead has, for leads
-- with no confirmed path: rental Prohibited points to Sell only, rental Allowed with an estimated net income is a Sell + Earn candidate.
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
    'screened_sell_earn', count(*) filter (where l.dual_path is null and l.regulation_status = 'Allowed' and l.estimated_net_monthly > 0)
  )
  from public.leads l
  where l.is_synthetic is not true
    and (p_state is null or p_state in ('all', '') or l.state = p_state);
$$;

revoke all on function public.get_dual_path_counts(text) from public, anon;
grant execute on function public.get_dual_path_counts(text) to authenticated;
