-- Portfolios (SCRUM-30): mark each collector's default portfolio and keep its owner from
-- deleting it.

alter table public.portfolio add column is_default boolean not null default false;

-- Accounts made before the sign-up trigger (SCRUM-18) may have no portfolio.
insert into public.portfolio (user_id, name)
select u.id, 'Main' from public.app_user u
where not exists (select 1 from public.portfolio p where p.user_id = u.id);

-- Per account: the oldest portfolio, which is the one made at sign-up even if renamed. The app
-- uses the same rule on a database without the column (apps/web/src/lib/portfolio/list.ts).
update public.portfolio set is_default = true
where id in (
  select distinct on (user_id) id from public.portfolio
  order by user_id, created_at, id
);

create unique index portfolio_one_default_idx on public.portfolio (user_id) where is_default;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profile (user_id) values (new.id);
  insert into public.portfolio (user_id, name, is_default) values (new.id, 'Main', true);
  return new;
end;
$$;

-- A collector cannot set the mark: insert is limited to these columns (update is already
-- limited to name).
revoke insert on public.portfolio from authenticated;
grant insert (id, user_id, name) on public.portfolio to authenticated;

-- Account deletion cascades and server jobs are not subject to this policy.
drop policy "verified collectors delete their own portfolios" on public.portfolio;
create policy "verified collectors delete their own portfolios" on public.portfolio
  for delete to authenticated
  using (user_id = (select app.current_user_id()) and not is_default and (select public.is_verified()));
