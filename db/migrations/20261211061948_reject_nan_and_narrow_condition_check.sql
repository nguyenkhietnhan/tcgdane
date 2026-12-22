-- Postgres sorts numeric NaN above every number, so the ">= 0" checks let it
-- through, and one NaN turns any total that includes it into NaN.
alter table public.price_point
  add constraint price_point_price_is_number check (market_price_usd <> 'NaN');

alter table public.holding
  add constraint holding_cost_is_number check (cost_usd <> 'NaN' and cost_vnd <> 'NaN'),
  add constraint holding_override_is_number
    check (override_usd <> 'NaN' and override_vnd <> 'NaN');

-- Check the condition only when a holding is added or its variant or condition
-- is set. Otherwise a later catalog correction (card to sealed, or a new grade)
-- would block every edit of holdings made before it.
drop trigger holding_check_condition on public.holding;

create trigger holding_check_condition
  before insert or update of variant_id, condition on public.holding
  for each row execute function public.holding_check_condition();
