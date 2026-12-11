-- Catalog (game → set → product → variant) and prices.
-- Anyone can read these tables; only server jobs (service_role) can change them.

create table public.game (
  id bigint generated always as identity primary key,
  slug text not null unique check (btrim(slug) <> ''),
  name text not null check (btrim(name) <> ''),
  created_at timestamptz not null default now()
);

-- Named card_set because "set" is an SQL keyword.
create table public.card_set (
  id bigint generated always as identity primary key,
  game_id bigint not null references public.game on delete restrict,
  -- The importer's stable key (TCGdex set ID).
  code text not null check (btrim(code) <> ''),
  name text not null check (btrim(name) <> ''),
  release_date date,
  -- Used to find sealed products and prices.
  tcgplayer_group_id integer,
  created_at timestamptz not null default now(),
  unique (game_id, code)
);

create table public.product (
  id bigint generated always as identity primary key,
  set_id bigint not null references public.card_set on delete restrict,
  -- The importer's stable key within the set.
  key text not null check (btrim(key) <> ''),
  type text not null check (type in ('card', 'sealed')),
  name text not null check (btrim(name) <> ''),
  number text,
  rarity text,
  image_url text,
  created_at timestamptz not null default now(),
  unique (set_id, key)
);

create table public.variant (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.product on delete restrict,
  -- TCGplayer's finish name: Normal, Holofoil, Reverse Holofoil, ...
  finish text not null check (btrim(finish) <> ''),
  language text not null default 'en' check (btrim(language) <> ''),
  grade_company text check (btrim(grade_company) <> ''),
  grade_value numeric(3, 1),
  tcgdex_card_id text,
  -- Not unique: several finishes share one TCGplayer product.
  tcgplayer_product_id integer,
  created_at timestamptz not null default now(),
  check ((grade_company is null) = (grade_value is null)),
  unique nulls not distinct (product_id, finish, language, grade_company, grade_value)
);

create index variant_tcgplayer_product_id_idx on public.variant (tcgplayer_product_id);

-- The price of a variant from effective_date until the next row for the same source.
-- A row is added only when the price changes. No other columns, to keep rows small.
create table public.price_point (
  variant_id bigint not null references public.variant on delete cascade,
  source text not null check (btrim(source) <> ''),
  effective_date date not null,
  market_price_usd numeric(12, 2) not null check (market_price_usd >= 0),
  primary key (variant_id, source, effective_date)
);

-- When a source was last asked about a variant, changed price or not.
create table public.price_check (
  variant_id bigint not null references public.variant on delete cascade,
  source text not null check (btrim(source) <> ''),
  last_checked_on date not null,
  primary key (variant_id, source)
);

-- Access: take everything away first, so the result does not depend on
-- Supabase's default privileges.
revoke all on
  public.game, public.card_set, public.product, public.variant,
  public.price_point, public.price_check
from anon, authenticated;

grant select on
  public.game, public.card_set, public.product, public.variant,
  public.price_point, public.price_check
to anon, authenticated;

grant all on
  public.game, public.card_set, public.product, public.variant,
  public.price_point, public.price_check
to service_role;

alter table public.game enable row level security;
alter table public.card_set enable row level security;
alter table public.product enable row level security;
alter table public.variant enable row level security;
alter table public.price_point enable row level security;
alter table public.price_check enable row level security;

create policy "anyone can read games" on public.game
  for select to anon, authenticated using (true);
create policy "anyone can read sets" on public.card_set
  for select to anon, authenticated using (true);
create policy "anyone can read products" on public.product
  for select to anon, authenticated using (true);
create policy "anyone can read variants" on public.variant
  for select to anon, authenticated using (true);
create policy "anyone can read prices" on public.price_point
  for select to anon, authenticated using (true);
create policy "anyone can read price checks" on public.price_check
  for select to anon, authenticated using (true);

insert into public.game (slug, name) values ('pokemon', 'Pokémon');
