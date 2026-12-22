-- Daily price job (SCRUM-25): one function the job calls with the service role, once per batch.
-- A price point is added only when the price changes; price_check records the data date.

create function public.ingest_prices(
  p_source text,
  p_date date,
  p_prices jsonb -- [ { variant_id, price } ]
) returns jsonb
language plpgsql set search_path = ''
as $$
declare
  v_result jsonb;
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
  -- Checked against newer data already: older data changes nothing.
  stale as (
    select i.variant_id
      from input i
      join public.price_check c on c.variant_id = i.variant_id and c.source = p_source
     where c.last_checked_on > p_date
  ),
  fresh as (
    select * from input i
     where not exists (select 1 from stale s where s.variant_id = i.variant_id)
  ),
  compared as (
    select f.variant_id, f.price, latest.effective_date, latest.market_price_usd
      from fresh f
      left join lateral (
        select p.effective_date, p.market_price_usd
          from public.price_point p
         where p.variant_id = f.variant_id and p.source = p_source and p.effective_date <= p_date
         order by p.effective_date desc
         limit 1
      ) latest on true
  ),
  -- A corrected price for the same date replaces that date's row.
  changed as (
    update public.price_point p
       set market_price_usd = c.price
      from compared c
     where p.variant_id = c.variant_id and p.source = p_source and p.effective_date = p_date
       and c.effective_date = p_date and p.market_price_usd <> c.price
    returning 1
  ),
  added as (
    insert into public.price_point (variant_id, source, effective_date, market_price_usd)
    select c.variant_id, p_source, p_date, c.price
      from compared c
     where c.effective_date is distinct from p_date and c.market_price_usd is distinct from c.price
    returning 1
  ),
  checked as (
    insert into public.price_check as k (variant_id, source, last_checked_on)
    select f.variant_id, p_source, p_date from fresh f
    on conflict (variant_id, source) do update set last_checked_on = excluded.last_checked_on
      where k.last_checked_on < excluded.last_checked_on
    returning 1
  )
  select jsonb_build_object(
    'added', (select count(*) from added),
    'changed', (select count(*) from changed),
    'unchanged', (select count(*) from fresh)
                 - (select count(*) from added) - (select count(*) from changed),
    'stale', (select count(*) from stale)
  ) into v_result;

  return v_result;
end;
$$;

-- Only the price job calls it; nobody reaches it through the public API.
revoke all on function public.ingest_prices(text, date, jsonb) from public, anon, authenticated;
grant execute on function public.ingest_prices(text, date, jsonb) to service_role;
