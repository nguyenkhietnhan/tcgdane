-- Daily USD to VND rates (SCRUM-27). One per date, written only by the daily job; a stored rate
-- is never changed (the job inserts and ignores dates it already has).

create table public.fx_rate (
  rate_date date primary key,
  -- How many VND one USD was worth that day. NaN passes "> 0" in Postgres, so it is named.
  usd_vnd numeric(14, 6) not null check (usd_vnd > 0 and usd_vnd <> 'NaN'),
  source text not null check (btrim(source) <> '')
);

revoke all on public.fx_rate from anon, authenticated;
grant select on public.fx_rate to anon, authenticated;
grant all on public.fx_rate to service_role;

alter table public.fx_rate enable row level security;

create policy "anyone can read rates" on public.fx_rate
  for select to anon, authenticated using (true);
