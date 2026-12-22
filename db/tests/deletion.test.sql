-- What deleting removes, and what it refuses: spec.md FR-018 and FR-019.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(10);

insert into public.app_user (id, email, email_verified) values
  ('00000000-0000-0000-0000-00000000000a', '000a@example.com', true),
  ('00000000-0000-0000-0000-00000000000b', '000b@example.com', true);
-- The sign-up trigger gives every account a profile and "Main". These tests set up
-- their own rows, so start from an empty slate. Accounts are verified (SCRUM-18).
delete from public.portfolio;
delete from public.profile;

insert into public.game (slug, name) values ('testgame', 'Test Game');
insert into public.card_set (game_id, code, name)
  select id, 'ts1', 'Test Set' from public.game where slug = 'testgame';
insert into public.product (set_id, key, type, name)
  select id, 'ts1-1', 'card', 'Test Card' from public.card_set where code = 'ts1';
insert into public.variant (product_id, finish)
  select p.id, f.finish
  from public.product p, (values ('Normal'), ('Holofoil'), ('Reverse Holofoil')) as f (finish)
  where p.key = 'ts1-1';

create function public.test_variant(variant_finish text) returns bigint language sql as $$
  select v.id from public.variant v
  join public.product p on p.id = v.product_id
  where p.key = 'ts1-1' and v.finish = variant_finish;
$$;

-- Normal is held, Holofoil is watched, Reverse Holofoil only has a price.
insert into public.price_point values (public.test_variant('Reverse Holofoil'), 'tcgcsv', current_date, 1);
insert into public.price_check values (public.test_variant('Reverse Holofoil'), 'tcgcsv', current_date);

insert into public.profile (user_id) values
  ('00000000-0000-0000-0000-00000000000a'),
  ('00000000-0000-0000-0000-00000000000b');
insert into public.portfolio (id, user_id, name) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'A main'),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'B main'),
  ('10000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-00000000000b', 'B second');
insert into public.holding (portfolio_id, variant_id, condition, quantity) values
  ('10000000-0000-0000-0000-00000000000a', public.test_variant('Normal'), 'NM', 1),
  ('10000000-0000-0000-0000-00000000000b', public.test_variant('Normal'), 'NM', 1),
  ('10000000-0000-0000-0000-0000000000b2', public.test_variant('Normal'), 'NM', 1);
insert into public.watch (user_id, variant_id) values
  ('00000000-0000-0000-0000-00000000000a', public.test_variant('Holofoil')),
  ('00000000-0000-0000-0000-00000000000b', public.test_variant('Holofoil'));

-- A held or watched variant stays, even for a server job.
set local role service_role;
select throws_ok(
  $$delete from public.variant where id = public.test_variant('Normal')$$,
  '23503', null,
  'a held variant cannot be deleted'
);
select throws_ok(
  $$delete from public.variant where id = public.test_variant('Holofoil')$$,
  '23503', null,
  'a watched variant cannot be deleted'
);
select lives_ok(
  $$delete from public.variant where id = public.test_variant('Reverse Holofoil')$$,
  'a variant nobody holds or watches can be deleted'
);
reset role;
select is(
  (select (select count(*) from public.price_point) + (select count(*) from public.price_check)),
  0::bigint,
  'its prices go with it'
);

-- Deleting a portfolio removes its holdings.
delete from public.portfolio where id = '10000000-0000-0000-0000-0000000000b2';
select is_empty(
  $$select 1 from public.holding where portfolio_id = '10000000-0000-0000-0000-0000000000b2'$$,
  'deleting a portfolio removes its holdings'
);

-- Deleting an account removes all of that collector's data and nothing else.
delete from public.app_user where id = '00000000-0000-0000-0000-00000000000a';

select is_empty(
  $$select 1 from public.profile where user_id = '00000000-0000-0000-0000-00000000000a'$$,
  'the deleted account has no profile'
);
select is_empty(
  $$select 1 from public.portfolio where user_id = '00000000-0000-0000-0000-00000000000a'$$,
  'the deleted account has no portfolio'
);
select is_empty(
  $$select 1 from public.holding where portfolio_id = '10000000-0000-0000-0000-00000000000a'$$,
  'the deleted account has no holding'
);
select is_empty(
  $$select 1 from public.watch where user_id = '00000000-0000-0000-0000-00000000000a'$$,
  'the deleted account has no watch'
);
select results_eq(
  $$select
      (select count(*) from public.profile),
      (select count(*) from public.portfolio),
      (select count(*) from public.holding),
      (select count(*) from public.watch)$$,
  'values (1::bigint, 1::bigint, 1::bigint, 1::bigint)',
  'the other collector keeps their data'
);

select * from finish();
rollback;
