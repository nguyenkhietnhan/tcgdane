-- Rebuilding one variant's price history: SCRUM-148 spec.md FR-002 to FR-006 and FR-009.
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
  select id, k, 'card', 'Test Card' from public.card_set, unnest(array['ts1-1', 'ts1-2']) k where code = 'ts1';
insert into public.variant (product_id, finish) select id, 'Normal' from public.product where key like 'ts1-%';

create function public.test_variant(card text) returns bigint language sql as $$
  select v.id from public.variant v join public.product p on p.id = v.product_id where p.key = card;
$$;
create view public.test_points as
  select p.key, x.source, x.effective_date, x.market_price_usd
    from public.price_point x
    join public.variant v on v.id = x.variant_id
    join public.product p on p.id = v.product_id
   where p.key like 'ts1-%';

-- The wrong product's history, a second variant and a second source.
insert into public.price_point values
  (public.test_variant('ts1-1'), 't148', '2026-01-01', 50),
  (public.test_variant('ts1-1'), 't148', '2026-01-09', 60),
  (public.test_variant('ts1-1'), 'other', '2026-01-01', 7),
  (public.test_variant('ts1-2'), 't148', '2026-01-01', 8);
insert into public.price_check values
  (public.test_variant('ts1-1'), 't148', '2026-01-09'),
  (public.test_variant('ts1-2'), 't148', '2026-01-01');

set local role service_role;
select is(
  public.rebuild_price_history('t148', public.test_variant('ts1-1'), '[
    {"date": "2026-01-04", "price": 3}, {"date": "2026-01-02", "price": 2},
    {"date": "2026-01-03", "price": 2.001}, {"date": "2026-01-05", "price": 0}]'),
  2, 'one point for each price change'
);
reset role;

select results_eq(
  $$select effective_date, market_price_usd from public.test_points where key = 'ts1-1' and source = 't148' order by 1$$,
  $$values (date '2026-01-02', 2.00), (date '2026-01-04', 3.00)$$,
  'only the new prices remain'
);
select is(
  (select last_checked_on from public.price_check where variant_id = public.test_variant('ts1-1') and source = 't148'),
  date '2026-01-04', 'the last check is the last priced day'
);
select results_eq(
  $$select key, source, market_price_usd from public.test_points where key = 'ts1-2' or source = 'other' order by 1$$,
  $$values ('ts1-1', 'other', 7.00), ('ts1-2', 't148', 8.00)$$,
  'other variants and sources are unchanged'
);
select is((select count(*)::int from public.price_run where source = 't148'), 0, 'no price run is recorded');
select is(
  (select market_price_usd from public.latest_price where variant_id = public.test_variant('ts1-1')),
  3.00, 'the kept latest price follows'
);

set local role service_role;
select is(public.rebuild_price_history('t148', public.test_variant('ts1-1'), '[]'), 0, 'no price, no points');
reset role;
select is(
  (select count(*)::int from public.test_points where key = 'ts1-1' and source = 't148'), 0, 'the history is empty'
);
select is(
  (select count(*)::int from public.price_check where variant_id = public.test_variant('ts1-1') and source = 't148'),
  0, 'and so is the last check'
);

select throws_ok($$select public.rebuild_price_history('t148', 1, '{}')$$, 'P0001', null, 'prices must be a list');
set local role anon;
select throws_ok($$select public.rebuild_price_history('t148', 1, '[]')$$, '42501', null, 'a visitor cannot call it');
set local role authenticated;
select throws_ok($$select public.rebuild_price_history('t148', 1, '[]')$$, '42501', null, 'nor a collector');
reset role;

select * from finish();
rollback;
