-- Sets browsing by game (SCRUM-52). A set code is unique only within a game, so both functions
-- now name the game. The old signatures are dropped so nothing can still look a set up by code alone.
-- The same access as before: anyone may call them; security invoker, so row-level security applies.

drop function public.list_sets(integer, integer);
drop function public.list_set_cards(text, integer, integer);

-- Sets, newest release first (no date last, then by name). One page of at most 100 sets.
-- game_slug is the game's short name, used to build the set's address.
-- total_count is the number of sets overall, repeated on each row, for the page controls.
create function public.list_sets(page_size integer default 24, page_offset integer default 0)
returns table (
  game_slug text,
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
    g.slug,
    s.code,
    s.name,
    s.release_date,
    (select count(*) from public.product p where p.set_id = s.id and p.type = 'card'),
    count(*) over ()
  from public.card_set s
  join public.game g on g.id = s.game_id
  order by s.release_date desc nulls last, s.name, g.slug, s.code
  limit least(greatest(coalesce(page_size, 24), 1), 100)
  offset greatest(coalesce(page_offset, 0), 0)
$$;

-- The cards (not sealed products) of one set of one game, in natural number order: the text before
-- the first digit, then the first run of digits as a number, then the whole number text; no number
-- last. One page of at most 100 cards. An unknown game or set code returns no rows.
create function public.list_set_cards(game_slug text, set_code text, page_size integer default 24, page_offset integer default 0)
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
  join public.game g on g.id = s.game_id
  where g.slug = game_slug
    and s.code = set_code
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
revoke all on function public.list_set_cards(text, text, integer, integer) from public;
grant execute on function public.list_sets(integer, integer) to anon, authenticated, service_role;
grant execute on function public.list_set_cards(text, text, integer, integer) to anon, authenticated, service_role;
