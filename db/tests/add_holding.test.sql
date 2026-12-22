-- SCRUM-31: add_holding merges only full matches and keeps each collector to their own.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(14);

insert into public.app_user (id, email, email_verified) values
  ('00000000-0000-0000-0000-00000000000a', '000a@example.com', true),
  ('00000000-0000-0000-0000-00000000000b', '000b@example.com', true),
  ('00000000-0000-0000-0000-00000000000c', '000c@example.com', false);
delete from public.portfolio;

insert into public.game (slug, name) values ('testgame', 'Test Game');
insert into public.card_set (game_id, code, name)
  select id, 'ts1', 'Test Set' from public.game where slug = 'testgame';
insert into public.product (set_id, key, type, name)
  select id, 'card', 'card', 'card' from public.card_set where code = 'ts1';
insert into public.variant (product_id, finish)
  select id, 'Normal' from public.product where key = 'card';

insert into public.portfolio (id, user_id, name) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'A'),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'B'),
  ('10000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-00000000000c', 'C');

-- Adds to the collector's portfolio; the variant is the only one.
create function public.test_add(p uuid, q integer, d date, usd numeric, vnd numeric, cur text, cond text default 'NM')
returns text language sql as $$
  select public.add_holding(p, (select v.id from public.variant v join public.product x on x.id = v.product_id
    where x.key = 'card'), cond, q, d, usd, vnd, cur) ->> 'status';
$$;

set local role authenticated;
set local app.user_id to '00000000-0000-0000-0000-00000000000a';

select is(public.test_add('10000000-0000-0000-0000-00000000000a', 2, '2026-01-01', 10, 260000, 'USD'), 'added', 'a first add');
select is(public.test_add('10000000-0000-0000-0000-00000000000a', 3, '2026-01-01', 10, 999999, 'USD'), 'merged',
  'the entered amount decides, not the converted one');
select results_eq(
  $$select quantity, cost_vnd from public.holding$$, 'values (5, 260000.00::numeric)',
  'the quantity is raised and the stored amounts stay');
select is(public.test_add('10000000-0000-0000-0000-00000000000a', 1, '2026-01-02', 10, 260000, 'USD'), 'added', 'another date');
select is(public.test_add('10000000-0000-0000-0000-00000000000a', 1, '2026-01-01', 11, 260000, 'USD'), 'added', 'another cost');
select is(public.test_add('10000000-0000-0000-0000-00000000000a', 1, '2026-01-01', 10, 260000, 'VND'), 'added', 'another currency');
select is(public.test_add('10000000-0000-0000-0000-00000000000a', 1, '2026-01-01', 10, 260000, 'USD', 'LP'), 'added', 'another condition');
select is(public.test_add('10000000-0000-0000-0000-00000000000a', 1, '2026-01-01', null, null, null), 'added', 'no cost is not a zero cost');
select is(public.test_add('10000000-0000-0000-0000-00000000000a', 1, '2026-01-01', null, null, null), 'merged', 'two without a cost merge');
select is(public.test_add('10000000-0000-0000-0000-00000000000a', 100000, '2026-01-01', null, null, null), 'too_many', 'the limit holds across merges');

update public.holding set override_usd = 1, override_vnd = 26000, override_currency = 'USD' where cost_currency is null;
select is(public.test_add('10000000-0000-0000-0000-00000000000a', 1, '2026-01-01', null, null, null), 'added',
  'a holding with a manual price is not merged into');

select is(public.test_add('10000000-0000-0000-0000-00000000000b', 1, '2026-01-01', null, null, null), 'gone',
  'another collector''s portfolio does not exist for them');

set local app.user_id to '00000000-0000-0000-0000-00000000000c';
select is(public.test_add('10000000-0000-0000-0000-00000000000c', 1, '2026-01-01', null, null, null), 'refused', 'an unverified collector is refused');

set local role anon;
select throws_ok(
  $$select public.add_holding('10000000-0000-0000-0000-00000000000a', 1, 'NM', 1, '2026-01-01', null, null, null)$$,
  '42501', null, 'a signed-out visitor may not call it');

select * from finish();
rollback;
