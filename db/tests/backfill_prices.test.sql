-- Price history backfill: SCRUM-129 spec.md FR-005 to FR-008.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(12);

insert into public.game (slug, name) values ('testgame', 'Test Game');
insert into public.card_set (game_id, code, name)
  select id, 'ts1', 'Test Set' from public.game where slug = 'testgame';
insert into public.product (set_id, key, type, name)
  select id, 'ts1-1', 'card', 'Test Card' from public.card_set where code = 'ts1';
insert into public.variant (product_id, finish) select id, 'Normal' from public.product where key = 'ts1-1';

create function public.test_day(day date, price numeric) returns integer language sql as $$
  select public.backfill_prices('t129', day, jsonb_build_array(jsonb_build_object(
    'variant_id', (select v.id from public.variant v join public.product p on p.id = v.product_id where p.key = 'ts1-1'),
    'price', price)));
$$;
create view public.test_points as
  select effective_date, market_price_usd from public.price_point where source = 't129';

-- The daily job already saved 2026-01-10.
insert into public.price_point select v.id, 't129', date '2026-01-10', 5 from public.variant v
  join public.product p on p.id = v.product_id where p.key = 'ts1-1';
insert into public.price_check select v.id, 't129', date '2026-01-10' from public.variant v
  join public.product p on p.id = v.product_id where p.key = 'ts1-1';

set local role service_role;
select is(public.test_day('2026-01-01', 2), 1, 'the first day adds a point');
select is(public.test_day('2026-01-02', 2), 0, 'an unchanged price adds none');
select is(public.test_day('2026-01-04', 3), 1, 'a change adds one');
select is(public.test_day('2026-01-10', 9), 0, 'a saved point is not replaced');
select is(public.test_day('2026-01-04', 3), 0, 'running a day again adds nothing');
reset role;

select results_eq(
  'select * from public.test_points order by 1',
  $$values (date '2026-01-01', 2.00), (date '2026-01-04', 3.00), (date '2026-01-10', 5.00)$$,
  'history holds the changes and the saved point'
);
select is(
  (select max(last_checked_on) from public.price_check where source = 't129'),
  date '2026-01-10', 'the last check never moves back'
);
select is(
  (select count(*)::int from public.price_run where source = 't129'), 4, 'each day is recorded once'
);
select throws_ok($$select public.backfill_prices('t129', null, '[]')$$, 'P0001', null, 'a date is required');
select throws_ok($$select public.backfill_prices('t129', '2026-01-05', '{}')$$, 'P0001', null, 'prices must be a list');
set local role anon;
select throws_ok($$select public.backfill_prices('t129', '2026-01-05', '[]')$$, '42501', null, 'a visitor cannot call it');
set local role authenticated;
select throws_ok($$select public.backfill_prices('t129', '2026-01-05', '[]')$$, '42501', null, 'nor a collector');
reset role;

select * from finish();
rollback;
