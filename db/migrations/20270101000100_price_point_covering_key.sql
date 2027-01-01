-- SCRUM-168: one printing's saved prices lie all over price_point (one page each), which a small
-- host cannot always read within the visitor limit. The primary key now carries the price too, so
-- they are read from the index. Needs free disk for a second copy of the index while it is built;
-- price writes wait meanwhile, reads only while the old key is swapped out at the end.

create unique index price_point_pkey_covering on public.price_point (variant_id, source, effective_date)
  include (market_price_usd);

-- The index takes the constraint's name.
alter table public.price_point
  drop constraint price_point_pkey,
  add constraint price_point_pkey primary key using index price_point_pkey_covering;

-- An index-only read skips the table only for pages vacuum has seen. This table almost only grows,
-- which by default is vacuumed after 20% growth (well over a million rows): instead after each
-- day's worth of new points.
alter table public.price_point set (
  autovacuum_vacuum_insert_scale_factor = 0,
  autovacuum_vacuum_insert_threshold = 10000
);
