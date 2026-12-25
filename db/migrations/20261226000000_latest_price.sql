-- SCRUM-162: the current price of each variant, kept ready for the Explore filter and price sort,
-- so their cost does not grow with the price history. Derived from price_check and price_point by
-- triggers, so every write path (price job, backfill, data load) keeps it current.

create table public.latest_price (
  variant_id bigint primary key references public.variant on delete cascade,
  -- The source checked most recently; on the same day, the first by name.
  source text not null check (btrim(source) <> ''),
  market_price_usd numeric(12, 2) not null check (market_price_usd >= 0 and market_price_usd <> 'NaN')
);

revoke all on public.latest_price from anon, authenticated;
grant select on public.latest_price to anon, authenticated;
grant all on public.latest_price to service_role;

alter table public.latest_price enable row level security;

create policy "anyone can read latest prices" on public.latest_price
  for select to anon, authenticated using (true);

-- Recomputes the rows of the given variants. A variant whose chosen source has no price loses its row.
create function public.refresh_latest_price(p_variant_ids bigint[]) returns void
language plpgsql set search_path = ''
as $$
begin
  -- One writer at a time: the statement below then sees what the writer before it committed.
  perform pg_advisory_xact_lock(hashtext('public.latest_price'));

  with wanted as (
    select distinct u.id from unnest(p_variant_ids) as u(id)
  ),
  current_price as (
    select w.id as variant_id, c.source, p.market_price_usd
      from wanted w
      join public.variant v on v.id = w.id
      cross join lateral (
        select k.source from public.price_check k
         where k.variant_id = w.id order by k.last_checked_on desc, k.source limit 1) c
      cross join lateral (
        select q.market_price_usd from public.price_point q
         where q.variant_id = w.id and q.source = c.source order by q.effective_date desc limit 1) p
  ),
  gone as (
    delete from public.latest_price l
     using wanted w
     where l.variant_id = w.id
       and not exists (select 1 from current_price n where n.variant_id = w.id)
  )
  insert into public.latest_price as l (variant_id, source, market_price_usd)
  select variant_id, source, market_price_usd from current_price
  on conflict (variant_id) do update
    set source = excluded.source, market_price_usd = excluded.market_price_usd
    where (l.source, l.market_price_usd) is distinct from (excluded.source, excluded.market_price_usd);
end;
$$;

revoke all on function public.refresh_latest_price(bigint[]) from public, anon, authenticated;
grant execute on function public.refresh_latest_price(bigint[]) to service_role;

-- Once per statement, for the variants that statement touched. Each branch names only the
-- transition tables its trigger declares.
create function public.price_changed() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform public.refresh_latest_price(array(select distinct variant_id from new_rows));
  elsif tg_op = 'DELETE' then
    perform public.refresh_latest_price(array(select distinct variant_id from old_rows));
  elsif tg_op = 'UPDATE' then
    perform public.refresh_latest_price(
      array(select variant_id from old_rows union select variant_id from new_rows));
  else
    -- TRUNCATE of either table leaves no variant with both a check and a price.
    delete from public.latest_price;
  end if;
  return null;
end;
$$;

revoke all on function public.price_changed() from public, anon, authenticated;

create trigger latest_price_insert after insert on public.price_point
  referencing new table as new_rows for each statement execute function public.price_changed();
create trigger latest_price_update after update on public.price_point
  referencing old table as old_rows new table as new_rows
  for each statement execute function public.price_changed();
create trigger latest_price_delete after delete on public.price_point
  referencing old table as old_rows for each statement execute function public.price_changed();
create trigger latest_price_truncate after truncate on public.price_point
  for each statement execute function public.price_changed();

create trigger latest_price_insert after insert on public.price_check
  referencing new table as new_rows for each statement execute function public.price_changed();
create trigger latest_price_update after update on public.price_check
  referencing old table as old_rows new table as new_rows
  for each statement execute function public.price_changed();
create trigger latest_price_delete after delete on public.price_check
  referencing old table as old_rows for each statement execute function public.price_changed();
create trigger latest_price_truncate after truncate on public.price_check
  for each statement execute function public.price_changed();

-- The prices already there.
select public.refresh_latest_price(array(select distinct variant_id from public.price_check));
analyze public.latest_price;
