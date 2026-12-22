-- Sign-up (SCRUM-18): every new account gets a profile and a portfolio "Main",
-- and only collectors with a verified email may save data.

-- 1. New accounts ---------------------------------------------------------

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profile (user_id) values (new.id);
  insert into public.portfolio (user_id, name) values (new.id, 'Main');
  return new;
end;
$$;

-- Only the trigger runs it; nobody calls it through the API.
revoke all on function public.handle_new_user() from public, anon, authenticated;

create trigger on_app_user_created
  after insert on public.app_user
  for each row execute function public.handle_new_user();

-- 2. Verified email -------------------------------------------------------

-- Ask the account, so a change of the flag counts at once.
create function public.is_verified() returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    (select u.email_verified
       from public.app_user u where u.id = (select app.current_user_id())),
    false);
$$;

revoke all on function public.is_verified() from public, anon, authenticated;
grant execute on function public.is_verified() to authenticated;

-- Reading stays limited to a collector's own rows. Saving also needs a verified email.
drop policy "collectors reach their own profile" on public.profile;
drop policy "collectors reach their own portfolios" on public.portfolio;
drop policy "collectors reach holdings in their own portfolios" on public.holding;
drop policy "collectors reach their own watches" on public.watch;

create policy "collectors read their own profile" on public.profile
  for select to authenticated
  using (user_id = (select app.current_user_id()));
create policy "verified collectors add their own profile" on public.profile
  for insert to authenticated
  with check (user_id = (select app.current_user_id()) and (select public.is_verified()));
create policy "verified collectors change their own profile" on public.profile
  for update to authenticated
  using (user_id = (select app.current_user_id()) and (select public.is_verified()))
  with check (user_id = (select app.current_user_id()) and (select public.is_verified()));

create policy "collectors read their own portfolios" on public.portfolio
  for select to authenticated
  using (user_id = (select app.current_user_id()));
create policy "verified collectors add their own portfolios" on public.portfolio
  for insert to authenticated
  with check (user_id = (select app.current_user_id()) and (select public.is_verified()));
create policy "verified collectors change their own portfolios" on public.portfolio
  for update to authenticated
  using (user_id = (select app.current_user_id()) and (select public.is_verified()))
  with check (user_id = (select app.current_user_id()) and (select public.is_verified()));
create policy "verified collectors delete their own portfolios" on public.portfolio
  for delete to authenticated
  using (user_id = (select app.current_user_id()) and (select public.is_verified()));

create policy "collectors read holdings in their own portfolios" on public.holding
  for select to authenticated
  using (
    exists (
      select 1 from public.portfolio p
      where p.id = holding.portfolio_id and p.user_id = (select app.current_user_id())
    )
  );
create policy "verified collectors add holdings to their own portfolios" on public.holding
  for insert to authenticated
  with check (
    (select public.is_verified())
    and exists (
      select 1 from public.portfolio p
      where p.id = holding.portfolio_id and p.user_id = (select app.current_user_id())
    )
  );
create policy "verified collectors change holdings in their own portfolios" on public.holding
  for update to authenticated
  using (
    (select public.is_verified())
    and exists (
      select 1 from public.portfolio p
      where p.id = holding.portfolio_id and p.user_id = (select app.current_user_id())
    )
  )
  with check (
    (select public.is_verified())
    and exists (
      select 1 from public.portfolio p
      where p.id = holding.portfolio_id and p.user_id = (select app.current_user_id())
    )
  );
create policy "verified collectors delete holdings in their own portfolios" on public.holding
  for delete to authenticated
  using (
    (select public.is_verified())
    and exists (
      select 1 from public.portfolio p
      where p.id = holding.portfolio_id and p.user_id = (select app.current_user_id())
    )
  );

create policy "collectors read their own watches" on public.watch
  for select to authenticated
  using (user_id = (select app.current_user_id()));
create policy "verified collectors add their own watches" on public.watch
  for insert to authenticated
  with check (user_id = (select app.current_user_id()) and (select public.is_verified()));
create policy "verified collectors delete their own watches" on public.watch
  for delete to authenticated
  using (user_id = (select app.current_user_id()) and (select public.is_verified()));
