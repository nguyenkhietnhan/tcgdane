-- Sets browsing (SCRUM-23, C-03). No new table: two read-only functions over card_set and product.
-- Anyone may call them; they read only tables anyone may read (security invoker, so row-level security applies).

-- Sets, newest release first (no date last, then by name). One page of at most 100 sets.
-- total_count is the number of sets overall, repeated on each row, for the page controls.
create function public.list_sets(page_size integer default 24, page_offset integer default 0)
returns table (
  code text,
  name text,
  release_date date,
  card_count bigint,
  total_count bigint
)
language sql stable security invoker
set search_path = ''
as $$
  select
    s.code,
    s.name,
    s.release_date,
    (select count(*) from public.product p where p.set_id = s.id and p.type = 'card'),
    count(*) over ()
  from public.card_set s
  order by s.release_date desc nulls last, s.name, s.code
  limit least(greatest(coalesce(page_size, 24), 1), 100)
  offset greatest(coalesce(page_offset, 0), 0)
$$;

-- The cards (not sealed products) of one set, in natural number order: the text before the first
-- digit, then the first run of digits as a number, then the whole number text; no number last.
-- One page of at most 100 cards. An unknown set code returns no rows.
create function public.list_set_cards(set_code text, page_size integer default 24, page_offset integer default 0)
returns table (
  id bigint,
  name text,
  number text,
  rarity text,
  image_url text,
  total_count bigint
)
language sql stable security invoker
set search_path = ''
as $$
  select
    p.id,
    p.name,
    p.number,
    p.rarity,
    p.image_url,
    count(*) over ()
  from public.product p
  join public.card_set s on s.id = p.set_id
  where s.code = set_code
    and p.type = 'card'
  order by
    p.number is null,
    substring(p.number from '^\D*'),
    substring(p.number from '\d+')::numeric nulls last,
    p.number,
    p.id
  limit least(greatest(coalesce(page_size, 24), 1), 100)
  offset greatest(coalesce(page_offset, 0), 0)
$$;

revoke all on function public.list_sets(integer, integer) from public;
revoke all on function public.list_set_cards(text, integer, integer) from public;
grant execute on function public.list_sets(integer, integer) to anon, authenticated, service_role;
grant execute on function public.list_set_cards(text, integer, integer) to anon, authenticated, service_role;
