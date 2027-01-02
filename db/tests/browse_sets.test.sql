-- Sets browsing: spec.md User Stories 1 to 3 (SCRUM-23).
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(25);

insert into public.game (slug, name) values ('browsegame', 'Browse Game');

-- Dates in 2098 and 2099 sort before any real set, so loaded catalog data does not matter.
insert into public.card_set (game_id, code, name, release_date)
select g.id, c.code, c.name, c.release_date::date
from public.game g,
  (values
    ('bs-a', 'Browse Alpha', '2099-01-01'),
    ('bs-b', 'Browse Beta', '2099-01-01'),
    ('bs-c', 'Browse Gamma', '2099-06-01'),
    ('bs-d', 'Browse Delta', '2098-01-01'),
    ('bs-nodate', 'Browse Undated', null),
    ('bs-empty', 'Browse Empty', '2097-01-01')
  ) as c (code, name, release_date)
where g.slug = 'browsegame';

insert into public.product (set_id, key, type, name, number, rarity, image_url)
select s.id, p.key, p.type, p.name, p.number, p.rarity, p.image_url
from public.card_set s
join (values
  ('bs-d', 'c11', 'card', 'Card eleven', '11', 'Common', null),
  ('bs-d', 'c10', 'card', 'Card ten', '10', 'Common', null),
  ('bs-d', 'c2', 'card', 'Card two', '2', 'Rare', 'https://example.com/2.png'),
  ('bs-d', 'c1', 'card', 'Card one', '1', null, null),
  ('bs-d', 'tg1', 'card', 'Card TG01', 'TG01', 'Rare', null),
  ('bs-d', 'cn', 'card', 'Card no number', null, null, null),
  ('bs-d', 'box', 'sealed', 'Booster Box', null, null, null)
) as p (set_code, key, type, name, number, rarity, image_url) on p.set_code = s.code;

-- US1: set order.
select is(
  (select array_agg(code order by ord) from (
     select code, row_number() over () as ord from public.list_sets(100, 0)
   ) t where code in ('bs-a', 'bs-b', 'bs-c', 'bs-d')),
  array['bs-c', 'bs-a', 'bs-b', 'bs-d'],
  'sets are newest first, and the same date is ordered by name'
);
select ok(
  (select release_date is null from public.list_sets(1, (select count(*)::int - 1 from public.card_set))),
  'a set with no release date comes last'
);
select is(
  (select name from public.list_sets(1, 0)),
  'Browse Gamma', 'the newest set is first on page 1'
);
select is(
  (select card_count from public.list_sets(100, 0) where code = 'bs-d'),
  6::bigint, 'card count excludes sealed products'
);
select is(
  (select card_count from public.list_sets(100, 0) where code = 'bs-empty'),
  0::bigint, 'a set with no cards has count 0'
);

-- US3: paging.
select is(
  (select count(*)::int from public.list_sets(2, 0)),
  2, 'page size limits the rows'
);
select ok(
  (select min(total_count) = (select count(*) from public.card_set) from public.list_sets(2, 0)),
  'total_count is the number of sets overall'
);
select is(
  (select count(*)::int from public.list_sets(2, 1000000)),
  0, 'an offset past the end returns no rows'
);

-- US2: cards of a set.
select is(
  (select array_agg(number order by ord) from (
     select number, row_number() over () as ord from public.list_set_cards('browsegame', 'bs-d', 100, 0)
   ) t),
  array['1', '2', '10', '11', 'TG01', null]::text[],
  'natural number order: 2 before 10, prefixed after plain, no number last'
);
select is(
  (select count(*)::int from public.list_set_cards('browsegame', 'bs-d', 100, 0) where name = 'Booster Box'),
  0, 'sealed products are not listed'
);
select is(
  (select count(*)::int from public.list_set_cards('browsegame', 'bs-d', 4, 0)),
  4, 'page size limits the cards'
);
select is(
  (select min(total_count) from public.list_set_cards('browsegame', 'bs-d', 4, 0)),
  6::bigint, 'total_count is the number of cards in the set'
);
select is_empty(
  $$select * from public.list_set_cards('browsegame', 'no-such-set', 24, 0)$$,
  'an unknown set code returns no rows'
);

-- SCRUM-52: a set code is unique only within a game, so every lookup names the game.
insert into public.game (slug, name) values ('browsegame2', 'Browse Game Two');
insert into public.card_set (game_id, code, name, release_date)
select id, 'bs-d', 'Browse Delta Two', '2098-01-01' from public.game where slug = 'browsegame2';
insert into public.product (set_id, key, type, name, number)
select s.id, 'two1', 'card', 'Other game card', '1'
from public.card_set s join public.game g on g.id = s.game_id
where g.slug = 'browsegame2' and s.code = 'bs-d';

select is(
  (select array_agg(name) from public.list_set_cards('browsegame2', 'bs-d', 100, 0)),
  array['Other game card'],
  'the same set code in another game returns only that game''s cards'
);
select is(
  (select count(*)::int from public.list_set_cards('browsegame', 'bs-d', 100, 0) where name = 'Other game card'),
  0, 'a game''s set does not list the other game''s cards'
);
select is(
  (select count(*)::int from public.list_set_cards('browsegame', 'bs-d', 100, 0)),
  6, 'the first game still has its own six cards'
);
select is_empty(
  $$select * from public.list_set_cards('no-such-game', 'bs-d', 24, 0)$$,
  'an unknown game returns no rows'
);
select is_empty(
  $$select * from public.list_set_cards('browsegame2', 'bs-a', 24, 0)$$,
  'a code that exists only in another game returns no rows'
);
select is(
  (select array_agg(game_slug order by game_slug) from public.list_sets(100, 0) where code = 'bs-d'),
  array['browsegame', 'browsegame2'],
  'the sets list names the game of each set, so two sets with one code stay apart'
);
select is(
  (select array_agg(game_slug) from public.list_sets(100, 0) where code = 'bs-a'),
  array['browsegame'],
  'a set row carries its own game'
);

-- Guests: the functions run for anon.
set local role anon;
select is(
  (select count(*)::int from public.list_set_cards('browsegame', 'bs-d', 100, 0)),
  6, 'anon can browse cards'
);
reset role;

-- SCRUM-139: the sets of an era stay together, eras ordered by their newest set.
select is(public.import_catalog_set('era-a1', 'Era A old', date '2150-01-01', 'Era A'), 'added', 'a set is imported with its era');
select public.import_catalog_set('era-b1', 'Era B', date '2150-06-01', 'Era B');
select public.import_catalog_set('era-a2', 'Era A new', date '2151-01-01', 'Era A');
select is(
  (select array_agg(code || ':' || era) from public.list_sets(3, 0)),
  array['era-a2:Era A', 'era-a1:Era A', 'era-b1:Era B'],
  'an era is listed whole before an older era, though its oldest set is older'
);
select is(
  public.import_catalog_set('era-a1', 'Era A old', date '2150-01-01'), 'unchanged',
  'an import without an era changes nothing'
);
select is(
  (select era from public.card_set where code = 'era-a1'),
  'Era A', 'and keeps the stored era'
);

select * from finish();
rollback;
