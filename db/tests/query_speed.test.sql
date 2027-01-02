-- The stored search names follow every write, and the price key carries the price (SCRUM-168).
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(8);

insert into public.card_set (game_id, code, name)
  select id, 'speed-test', 'Pokémon Speed' from public.game where slug = 'pokemon';
insert into public.product (set_id, key, type, name)
  select id, '1', 'card', 'Farfetch’d É' from public.card_set where code = 'speed-test';
insert into public.variant (product_id, finish)
  select p.id, 'Normal' from public.product p join public.card_set s on s.id = p.set_id where s.code = 'speed-test';

set local role anon;
select is((select search_name from public.card_set where code = 'speed-test'), 'pokemon speed',
  'a set name is kept ready for matching');
select is((select p.search_name from public.product p join public.card_set s on s.id = p.set_id where s.code = 'speed-test'),
  'farfetch''d e', 'so is a card name');
reset role;

update public.product set name = 'Évoli' where set_id = (select id from public.card_set where code = 'speed-test');
update public.card_set set name = 'Renamed' where code = 'speed-test';
select is((select p.search_name || ' / ' || s.search_name from public.product p
             join public.card_set s on s.id = p.set_id where s.code = 'speed-test'),
  'evoli / renamed', 'both follow a rename');
set local role anon;
select is((select count(*) from public.search_cards('EVOLI renamed')), 1::bigint, 'search finds the new names');
reset role;

select is(pg_get_constraintdef(oid), 'PRIMARY KEY (variant_id, source, effective_date) INCLUDE (market_price_usd)',
  'the price key carries the price')
  from pg_constraint where conrelid = 'public.price_point'::regclass and contype = 'p';

select ok((select reloptions @> array['autovacuum_vacuum_insert_scale_factor=0', 'autovacuum_vacuum_insert_threshold=10000']
             from pg_class where oid = 'public.price_point'::regclass),
  'new price points are vacuumed soon, so the history stays readable from the index');

create function pg_temp.point(price numeric) returns text language sql as $$
  select format($f$insert into public.price_point (variant_id, source, effective_date, market_price_usd)
    select v.id, 'speed', '2026-01-01', %s from public.variant v
      join public.product p on p.id = v.product_id
      join public.card_set s on s.id = p.set_id where s.code = 'speed-test'$f$, price)
$$;
select lives_ok(pg_temp.point(1), 'a price is saved');
select throws_ok(pg_temp.point(2), '23505', null, 'and the same day is still refused twice');

select * from finish();
rollback;
