-- Text search: spec.md User Story 1 and edge cases (SCRUM-22).
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(14);

insert into public.game (slug, name) values ('searchgame', 'Search Game');

insert into public.card_set (game_id, code, name, release_date)
select id, c.code, c.name, c.release_date::date
from public.game g,
  (values ('sg1', 'Alpha Set', '2025-01-01'), ('sg2', 'Beta Set', '2026-01-01')) as c (code, name, release_date)
where g.slug = 'searchgame';

insert into public.product (set_id, key, type, name, number, rarity, image_url)
select s.id, p.key, p.type, p.name, p.number, p.rarity, p.image_url
from public.card_set s
join (values
  ('sg1', 'a-1', 'card', 'Pikachu', '025', 'Common', 'https://example.com/a1.png'),
  ('sg2', 'b-1', 'card', 'Pikachu V', '044', 'Rare', null),
  ('sg1', 'a-2', 'card', E'Pok\u00e9mon Breeder', '130', null, null),
  ('sg1', 'a-3', 'card', 'Charizard', '004', 'Rare Holo', null),
  ('sg1', 'a-4', 'card', '100% Fire_Type', '005', 'Common', null),
  ('sg1', 'a-box', 'sealed', 'Pikachu Booster Box', null, null, null)
) as p (set_code, key, type, name, number, rarity, image_url) on p.set_code = s.code;

-- Rows made by the test only: every query below names them, so loaded catalog data does not matter
-- except where a test says so.
select is(
  (select count(*)::int from public.search_cards('Pikachu') where set_code in ('sg1', 'sg2')),
  2, 'a name finds its cards and not sealed products'
);
select is(
  (select name from public.search_cards('pikachu') where set_code = 'sg1' limit 1),
  'Pikachu', 'case does not matter'
);
select is(
  (select count(*)::int from public.search_cards('pika') where set_code in ('sg1', 'sg2')),
  2, 'part of a name matches'
);
select is(
  (select count(*)::int from public.search_cards('pokemon breeder') where set_code = 'sg1'),
  1, 'a query without accents finds an accented name'
);
select is(
  (select number from public.search_cards('pikachu 025') where set_code = 'sg1'),
  '025', 'name plus number finds the card with that number'
);
select is(
  (select count(*)::int from public.search_cards('pikachu 025') where name = 'Pikachu V'),
  0, 'name plus number leaves out cards with another number'
);
select is(
  (select count(*)::int from public.search_cards('charizard alpha')),
  1, 'name plus set name matches'
);
select is(
  (select count(*)::int from public.search_cards('%') where set_code in ('sg1', 'sg2')),
  1, '% is plain text (matches only the card that contains it)'
);
select is(
  (select count(*)::int from public.search_cards('_') where set_code in ('sg1', 'sg2')),
  1, '_ is plain text (matches only the card that contains it)'
);
select is(
  (select count(*)::int from public.search_cards('   ')),
  0, 'a blank query returns nothing'
);
select is(
  (select count(*)::int from public.search_cards('zzzzqx')),
  0, 'a query with no match returns nothing'
);
select is(
  (select name from public.search_cards('pikachu') where set_code in ('sg1', 'sg2') limit 1),
  'Pikachu', 'an exact name comes before a longer name'
);
select is(
  (select rarity is null and image_url is null from public.search_cards('breeder') where set_code = 'sg1'),
  true, 'a card without rarity or image is still returned'
);

set local role anon;
select is(
  (select count(*)::int from public.search_cards('charizard') where set_code = 'sg1'),
  1, 'a visitor who is not signed in can search'
);
reset role;

select * from finish();
rollback;
