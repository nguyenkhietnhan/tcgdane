-- Price job function: SCRUM-25 spec.md User Stories 1 to 3.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(20);

select public.import_catalog_set('ip1', 'Price Set', date '2026-01-01');
select public.import_catalog_card($j$
  {"set_code":"ip1","key":"ip1-1","name":"Card One","number":"1","tcgdex_card_id":"ip1-1",
   "variants":[{"finish":"Normal","tcgplayer_product_id":900},
               {"finish":"Holofoil","tcgplayer_product_id":900}]}
$j$::jsonb);

create temporary view ids as
  select v.id, v.finish from public.variant v
    join public.product p on p.id = v.product_id where p.key = 'ip1-1';

create function pg_temp.ingest(p_date date, p_price numeric, p_source text default 'tcgcsv')
returns jsonb language sql as $$
  select public.ingest_prices(p_source, p_date,
    jsonb_build_array(jsonb_build_object(
      'variant_id', (select id from ids where finish = 'Normal'), 'price', p_price)));
$$;

create temporary view points as
  select effective_date::text || ' ' || market_price_usd::text as point
    from public.price_point
   where variant_id = (select id from ids where finish = 'Normal') and source = 'tcgcsv'
   order by effective_date;

create temporary view checked as
  select last_checked_on from public.price_check
   where variant_id = (select id from ids where finish = 'Normal') and source = 'tcgcsv';

select is(pg_temp.ingest('2026-12-01', 2.00),
  '{"added":1,"changed":0,"unchanged":0,"stale":0}'::jsonb, 'a first price is added');
select results_eq('select point from points', array['2026-12-01 2.00'], 'with its date and price');
select is((select last_checked_on from checked), date '2026-12-01', 'and is marked checked');

select is(pg_temp.ingest('2026-12-01', 2.00),
  '{"added":0,"changed":0,"unchanged":1,"stale":0}'::jsonb, 'a second run changes nothing');

select is(pg_temp.ingest('2026-12-02', 2.00),
  '{"added":0,"changed":0,"unchanged":1,"stale":0}'::jsonb, 'the same price later adds no row');
select is((select last_checked_on from checked), date '2026-12-02', 'but the check date moves');

select is(pg_temp.ingest('2026-12-03', 2.50),
  '{"added":1,"changed":0,"unchanged":0,"stale":0}'::jsonb, 'a new price is added');
select results_eq('select point from points', array['2026-12-01 2.00', '2026-12-03 2.50'],
  'and the old one is kept');

select is(pg_temp.ingest('2026-12-03', 2.60),
  '{"added":0,"changed":1,"unchanged":0,"stale":0}'::jsonb, 'a corrected price is a change');
select results_eq('select point from points', array['2026-12-01 2.00', '2026-12-03 2.60'],
  'that replaces only that date');

select is(pg_temp.ingest('2026-12-02', 9.00),
  '{"added":0,"changed":0,"unchanged":0,"stale":1}'::jsonb, 'older data is refused');
select results_eq('select point from points', array['2026-12-01 2.00', '2026-12-03 2.60'],
  'and changes no price');
select is((select last_checked_on from checked), date '2026-12-03', 'nor the check date');

select is(pg_temp.ingest('2026-12-04', 0),
  '{"added":0,"changed":0,"unchanged":0,"stale":0}'::jsonb, 'a zero price is ignored');
select is((select last_checked_on from checked), date '2026-12-03', 'and is not a check');

select is(pg_temp.ingest('2026-12-04', 7.00, 'other'),
  '{"added":1,"changed":0,"unchanged":0,"stale":0}'::jsonb, 'another source has its own prices');
select results_eq('select point from points', array['2026-12-01 2.00', '2026-12-03 2.60'],
  'and leaves this source alone');

select is(
  (select count(*)::int from public.price_point
    where variant_id = (select id from ids where finish = 'Holofoil')),
  0, 'a variant not given a price gets none');

select is(
  (select bool_or(has_function_privilege(r, 'public.ingest_prices(text, date, jsonb)', 'execute'))
     from unnest(array['anon', 'authenticated']) r),
  false, 'visitors and collectors cannot run it');
select is(
  has_function_privilege('service_role', 'public.ingest_prices(text, date, jsonb)', 'execute'),
  true, 'the service role can run it');

select * from finish();
rollback;
