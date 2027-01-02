-- SCRUM-86: the data dates on which a price run completed without any failure, per source, so
-- the price chart can tell an unchanged price from a day nobody checked.

create table public.price_run (
  source text not null check (btrim(source) <> ''),
  data_date date not null,
  primary key (source, data_date)
);

revoke all on public.price_run from anon, authenticated;
grant select on public.price_run to anon, authenticated;
grant all on public.price_run to service_role;

alter table public.price_run enable row level security;

create policy "anyone can read price runs" on public.price_run
  for select to anon, authenticated using (true);

-- Only the price job calls it, once, after the whole run.
create function public.record_price_run(p_source text, p_date date) returns void
language sql set search_path = ''
as $$
  insert into public.price_run (source, data_date) values (p_source, p_date)
  on conflict (source, data_date) do nothing;
$$;

revoke all on function public.record_price_run(text, date) from public, anon, authenticated;
grant execute on function public.record_price_run(text, date) to service_role;
