-- Unverified users cannot save data: spec.md User Story 3 (SCRUM-18).
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select no_plan();

-- U is unverified, V is verified. The sign-up trigger gives each a profile and "Main".
insert into public.app_user (id, email, email_verified) values
  ('00000000-0000-0000-0000-0000000000a1', '00a1@example.com', false),
  ('00000000-0000-0000-0000-0000000000b1', '00b1@example.com', true);

insert into public.game (slug, name) values ('testgame', 'Test Game');
insert into public.card_set (game_id, code, name)
  select id, 'ts1', 'Test Set' from public.game where slug = 'testgame';
insert into public.product (set_id, key, type, name)
  select id, 'ts1-1', 'card', 'Test Card' from public.card_set where code = 'ts1';
insert into public.variant (product_id, finish)
  select id, 'Normal' from public.product where key = 'ts1-1';

-- A holding that V owns, set up before the checks.
insert into public.holding (id, portfolio_id, variant_id, condition, quantity)
  select '20000000-0000-0000-0000-0000000000b1', p.id, v.id, 'NM', 1
  from public.portfolio p, public.variant v
  where p.user_id = '00000000-0000-0000-0000-0000000000b1' limit 1;

-- An unverified user -----------------------------------------------------

set local role authenticated;
set local app.user_id to '00000000-0000-0000-0000-0000000000a1';

select is(public.is_verified(), false, 'an unverified user is not verified');

select results_eq(
  $$select name from public.portfolio$$, $$values ('Main')$$,
  'an unverified user can read their own Main'
);

select throws_ok(
  $$insert into public.portfolio (name) values ('Second')$$, '42501', null,
  'an unverified user cannot add a portfolio'
);
select is_empty(
  $$update public.portfolio set name = 'Renamed' returning 1$$,
  'an unverified user cannot rename a portfolio'
);
select is_empty(
  $$delete from public.portfolio returning 1$$,
  'an unverified user cannot delete a portfolio'
);
select throws_ok(
  $$insert into public.holding (portfolio_id, variant_id, condition, quantity)
    select p.id, v.id, 'NM', 1 from public.portfolio p, public.variant v$$,
  '42501', null,
  'an unverified user cannot add a holding'
);
select throws_ok(
  $$insert into public.watch (variant_id) select id from public.variant$$,
  '42501', null,
  'an unverified user cannot add a watch'
);
select is_empty(
  $$update public.profile set currency = 'VND' returning 1$$,
  'an unverified user cannot change their profile'
);

-- A verified user --------------------------------------------------------

reset role;
set local role authenticated;
set local app.user_id to '00000000-0000-0000-0000-0000000000b1';

select is(public.is_verified(), true, 'a verified user is verified');

select lives_ok(
  $$insert into public.portfolio (name) values ('Second')$$,
  'a verified user can add a portfolio'
);
select lives_ok(
  $$insert into public.holding (portfolio_id, variant_id, condition, quantity)
    select p.id, v.id, 'NM', 2 from public.portfolio p, public.variant v where p.name = 'Second'$$,
  'a verified user can add a holding'
);
select lives_ok(
  $$insert into public.watch (variant_id) select id from public.variant$$,
  'a verified user can add a watch'
);
select lives_ok(
  $$update public.profile set currency = 'VND'$$,
  'a verified user can change their profile'
);
select is(
  (select count(*)::int from public.portfolio), 2,
  'a verified user sees only their own portfolios'
);
select lives_ok(
  $$delete from public.portfolio where name = 'Second'$$,
  'a verified user can delete a portfolio'
);

-- Nobody can write another collector's rows, verified or not -------------

select is_empty(
  $$update public.portfolio set name = 'Taken' where user_id = '00000000-0000-0000-0000-0000000000a1' returning 1$$,
  'a verified user cannot change another collector''s portfolio'
);

-- The check cannot be called by visitors ---------------------------------

reset role;
set local role anon;
select throws_ok($$select public.is_verified()$$, '42501', null, 'visitors cannot call is_verified');

select * from finish();
rollback;
