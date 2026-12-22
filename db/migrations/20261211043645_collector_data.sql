-- Collector data: profile, portfolio, holding, watch.
-- Each collector reaches only their own rows; signed-out visitors reach none.

create table public.profile (
  user_id uuid primary key references public.app_user on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  currency text not null default 'USD' check (currency in ('USD', 'VND')),
  created_at timestamptz not null default now()
);

create table public.portfolio (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default app.current_user_id() references public.app_user on delete cascade,
  name text not null check (btrim(name) <> '' and char_length(name) <= 100),
  created_at timestamptz not null default now()
);

create index portfolio_user_id_idx on public.portfolio (user_id);

-- No unique rule on (portfolio_id, variant_id): merging holdings is the app's job.
create table public.holding (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolio on delete cascade,
  variant_id bigint not null references public.variant on delete restrict,
  condition text check (condition in ('NM', 'LP', 'MP', 'HP', 'DMG')),
  quantity integer not null check (quantity >= 1),
  -- The database's date (UTC). The app should send the collector's own date.
  purchase_date date not null default current_date,
  -- Cost per unit and manual price, as entered and converted once by the app.
  cost_usd numeric(14, 2) check (cost_usd >= 0),
  cost_vnd numeric(18, 2) check (cost_vnd >= 0),
  cost_currency text check (cost_currency in ('USD', 'VND')),
  override_usd numeric(14, 2) check (override_usd >= 0),
  override_vnd numeric(18, 2) check (override_vnd >= 0),
  override_currency text check (override_currency in ('USD', 'VND')),
  created_at timestamptz not null default now(),
  -- An amount is complete (both currencies and the one entered) or absent.
  constraint holding_cost_complete check (num_nonnulls(cost_usd, cost_vnd, cost_currency) in (0, 3)),
  constraint holding_override_complete
    check (num_nonnulls(override_usd, override_vnd, override_currency) in (0, 3))
);

create index holding_portfolio_id_idx on public.holding (portfolio_id);
create index holding_variant_id_idx on public.holding (variant_id);

-- Only an ungraded card has a condition, and it must have one. A check constraint
-- cannot express this because it depends on the variant and its product.
create function public.holding_check_condition() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  needs_condition boolean;
begin
  select p.type = 'card' and v.grade_company is null into needs_condition
  from public.variant v
  join public.product p on p.id = v.product_id
  where v.id = new.variant_id;

  -- For an unknown variant needs_condition is null: the foreign key reports it.
  if needs_condition and new.condition is null then
    raise exception 'an ungraded card needs a condition' using errcode = 'check_violation';
  elsif not needs_condition and new.condition is not null then
    raise exception 'sealed products and graded cards have no condition'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

create trigger holding_check_condition
  before insert or update on public.holding
  for each row execute function public.holding_check_condition();

create table public.watch (
  user_id uuid not null default app.current_user_id() references public.app_user on delete cascade,
  variant_id bigint not null references public.variant on delete restrict,
  created_at timestamptz not null default now(),
  primary key (user_id, variant_id)
);

create index watch_variant_id_idx on public.watch (variant_id);

-- Access: take everything away first, then grant only what is allowed.
revoke all on public.profile, public.portfolio, public.holding, public.watch
from anon, authenticated;

-- plan is left out of both column lists, so only server jobs can set it.
grant select, insert (user_id, currency), update (currency) on public.profile to authenticated;
grant select, insert, update (name), delete on public.portfolio to authenticated;
grant select, insert, update, delete on public.holding to authenticated;
grant select, insert, delete on public.watch to authenticated;

grant all on public.profile, public.portfolio, public.holding, public.watch to service_role;

alter table public.profile enable row level security;
alter table public.portfolio enable row level security;
alter table public.holding enable row level security;
alter table public.watch enable row level security;

create policy "collectors reach their own profile" on public.profile
  for all to authenticated
  using (user_id = (select app.current_user_id()))
  with check (user_id = (select app.current_user_id()));

create policy "collectors reach their own portfolios" on public.portfolio
  for all to authenticated
  using (user_id = (select app.current_user_id()))
  with check (user_id = (select app.current_user_id()));

create policy "collectors reach holdings in their own portfolios" on public.holding
  for all to authenticated
  using (
    exists (
      select 1 from public.portfolio p
      where p.id = holding.portfolio_id and p.user_id = (select app.current_user_id())
    )
  )
  with check (
    exists (
      select 1 from public.portfolio p
      where p.id = holding.portfolio_id and p.user_id = (select app.current_user_id())
    )
  );

create policy "collectors reach their own watches" on public.watch
  for all to authenticated
  using (user_id = (select app.current_user_id()))
  with check (user_id = (select app.current_user_id()));
