-- latest_price follows price_check and price_point, whatever writes them (SCRUM-162).
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(15);

insert into public.card_set (game_id, code, name)
  select id, 'latest-test', 'Latest test' from public.game where slug = 'pokemon';
insert into public.product (set_id, key, type, name)
  select id, '1', 'card', 'Test card' from public.card_set where code = 'latest-test';
insert into public.variant (product_id, finish)
  select id, 'Normal' from public.product where key = '1' and name = 'Test card';
create temporary table v as
  select v.id from public.variant v join public.product p on p.id = v.product_id where p.name = 'Test card';
grant select on v to service_role, anon, authenticated;

create function pg_temp.kept() returns text language sql as
  $$select source || ' ' || market_price_usd from public.latest_price where variant_id = (select id from v)$$;
create function pg_temp.price(p numeric) returns jsonb language sql as
  $$select jsonb_build_array(jsonb_build_object('variant_id', (select id from v), 'price', p))$$;

-- The price job and the backfill write as service_role.
set local role service_role;

select public.ingest_prices('b-source', '2026-06-10', pg_temp.price(5));
select is(pg_temp.kept(), 'b-source 5.00', 'a first price is kept');

select public.ingest_prices('b-source', '2026-06-10', pg_temp.price(6));
select is(pg_temp.kept(), 'b-source 6.00', 'a correction for the same date replaces it');

select public.backfill_prices('b-source', '2026-05-01', pg_temp.price(1));
select is(pg_temp.kept(), 'b-source 6.00', 'an older history day changes nothing');

select public.ingest_prices('b-source', '2026-06-11', pg_temp.price(7));
select is(pg_temp.kept(), 'b-source 7.00', 'a newer price replaces it');

select public.ingest_prices('c-source', '2026-06-11', pg_temp.price(9));
select is(pg_temp.kept(), 'b-source 7.00', 'on the same day the first source by name wins');

select public.ingest_prices('c-source', '2026-06-12', pg_temp.price(10));
select is(pg_temp.kept(), 'c-source 10.00', 'the source checked most recently wins');

insert into public.price_check (variant_id, source, last_checked_on) select id, 'd-source', '2026-06-13' from v;
select is(pg_temp.kept(), null, 'a newest source without a price leaves no kept price');

delete from public.price_check where source = 'd-source' and variant_id = (select id from v);
select is(pg_temp.kept(), 'c-source 10.00', 'removing that check brings the price back');

delete from public.price_point where source = 'c-source' and variant_id = (select id from v);
select is(pg_temp.kept(), null, 'removing the chosen source''s prices removes the kept price');

delete from public.price_check where source = 'c-source' and variant_id = (select id from v);
select is(pg_temp.kept(), 'b-source 7.00', 'the other source then counts');

set local role anon;
select is(pg_temp.kept(), 'b-source 7.00', 'visitors read kept prices');
select throws_ok($$update public.latest_price set market_price_usd = 0$$, '42501', null, 'visitors cannot write them');
set local role authenticated;
select throws_ok($$delete from public.latest_price$$, '42501', null, 'collectors cannot write them');
select throws_ok($$select public.refresh_latest_price('{}')$$, '42501', null, 'collectors cannot run the refresh');
reset role;

delete from public.variant where id = (select id from v);
select is((select count(*) from public.latest_price where variant_id = (select id from v)), 0::bigint,
  'removing a printing removes its kept price');

select * from finish();
rollback;
