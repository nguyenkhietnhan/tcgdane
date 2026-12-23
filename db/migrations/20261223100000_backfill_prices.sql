-- SCRUM-129: price history from the source's daily archives. ingest_prices ignores a date older
-- than the last check, so history has its own function. One call is one day, all or nothing.

create function public.backfill_prices(
  p_source text,
  p_date date,
  p_prices jsonb -- [ { variant_id, price } ]
) returns integer
language plpgsql set search_path = ''
as $$
declare
  v_added integer;
begin
  if p_date is null then
    raise exception 'p_date is required';
  end if;
  if jsonb_typeof(p_prices) is distinct from 'array' then
    raise exception 'p_prices must be an array';
  end if;

  with input as (
    select distinct on (e.variant_id) e.variant_id, round(e.price, 2) as price
      from jsonb_to_recordset(p_prices) as e(variant_id bigint, price numeric)
     where e.variant_id is not null and round(e.price, 2) > 0
     order by e.variant_id
  ),
  -- A point only where the price differs from the one in force that day. A saved point stays.
  added as (
    insert into public.price_point (variant_id, source, effective_date, market_price_usd)
    select i.variant_id, p_source, p_date, i.price
      from input i
      left join lateral (
        select p.market_price_usd
          from public.price_point p
         where p.variant_id = i.variant_id and p.source = p_source and p.effective_date <= p_date
         order by p.effective_date desc
         limit 1
      ) latest on true
     where latest.market_price_usd is distinct from i.price
    on conflict (variant_id, source, effective_date) do nothing
    returning 1
  ),
  checked as (
    insert into public.price_check as k (variant_id, source, last_checked_on)
    select i.variant_id, p_source, p_date from input i
    on conflict (variant_id, source) do update set last_checked_on = excluded.last_checked_on
      where k.last_checked_on < excluded.last_checked_on
  )
  select count(*) into v_added from added;

  perform public.record_price_run(p_source, p_date);
  return v_added;
end;
$$;

revoke all on function public.backfill_prices(text, date, jsonb) from public, anon, authenticated;
grant execute on function public.backfill_prices(text, date, jsonb) to service_role;
