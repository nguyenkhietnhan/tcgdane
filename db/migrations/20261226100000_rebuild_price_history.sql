-- SCRUM-148: replace one variant's history from one source, after its source product ID was
-- corrected. backfill_prices never changes a saved point, so it cannot do this.

create function public.rebuild_price_history(
  p_source text,
  p_variant_id bigint,
  p_prices jsonb -- every priced day of this variant: [ { date, price } ]
) returns integer
language plpgsql set search_path = ''
as $$
declare
  v_added integer;
  v_last date;
begin
  if p_source is null or p_variant_id is null then
    raise exception 'p_source and p_variant_id are required';
  end if;
  if jsonb_typeof(p_prices) is distinct from 'array' then
    raise exception 'p_prices must be an array';
  end if;

  delete from public.price_point where variant_id = p_variant_id and source = p_source;

  -- A point only where the price differs from the previous priced day, as the backfill saves them.
  with input as (
    select distinct on (e.date) e.date, round(e.price, 2) as price
      from jsonb_to_recordset(p_prices) as e(date date, price numeric)
     where e.date is not null and round(e.price, 2) > 0
     order by e.date
  ),
  compared as (
    select date, price, lag(price) over (order by date) as previous from input
  ),
  added as (
    insert into public.price_point (variant_id, source, effective_date, market_price_usd)
    select p_variant_id, p_source, date, price from compared where price is distinct from previous
    returning 1
  )
  select (select count(*) from added), (select max(date) from input) into v_added, v_last;

  -- The last day this product had a price. It may be earlier than the day recorded before,
  -- which belonged to the old product.
  if v_last is null then
    delete from public.price_check where variant_id = p_variant_id and source = p_source;
  else
    insert into public.price_check (variant_id, source, last_checked_on)
    values (p_variant_id, p_source, v_last)
    on conflict (variant_id, source) do update set last_checked_on = excluded.last_checked_on;
  end if;

  return v_added;
end;
$$;

revoke all on function public.rebuild_price_history(text, bigint, jsonb) from public, anon, authenticated;
grant execute on function public.rebuild_price_history(text, bigint, jsonb) to service_role;
