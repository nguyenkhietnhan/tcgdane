-- Each collector's data is private: spec.md User Story 1 and
-- contracts/data-access.md "What callers can expect".
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select no_plan();

-- Collectors A (…a) and B (…b) have data. Collector C (…c) has only an account.
insert into public.app_user (id, email, email_verified) values
  ('00000000-0000-0000-0000-00000000000a', '000a@example.com', true),
  ('00000000-0000-0000-0000-00000000000b', '000b@example.com', true),
  ('00000000-0000-0000-0000-00000000000c', '000c@example.com', true);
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
  select p.id, f.finish from public.product p, (values ('Normal'), ('Holofoil')) as f (finish)
  where p.key = 'ts1-1';

create function public.test_variant(variant_finish text) returns bigint language sql as $$
  select v.id from public.variant v
  join public.product p on p.id = v.product_id
  where p.key = 'ts1-1' and v.finish = variant_finish;
$$;

insert into public.profile (user_id) values
  ('00000000-0000-0000-0000-00000000000a'),
  ('00000000-0000-0000-0000-00000000000b');
insert into public.portfolio (id, user_id, name) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'A main'),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'B main');
insert into public.holding (id, portfolio_id, variant_id, condition, quantity) values
  ('20000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-00000000000a', public.test_variant('Normal'), 'NM', 1),
  ('20000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-00000000000b', public.test_variant('Normal'), 'NM', 2);
insert into public.watch (user_id, variant_id) values
  ('00000000-0000-0000-0000-00000000000a', public.test_variant('Normal')),
  ('00000000-0000-0000-0000-00000000000b', public.test_variant('Normal'));

-- Everything B owns, as one value, to show that nothing of it changes.
create function public.test_b_data() returns text language sql as $$
  select concat_ws(' | ',
    (select string_agg(t::text, ';') from public.profile t
      where user_id = '00000000-0000-0000-0000-00000000000b'),
    (select string_agg(t::text, ';') from public.portfolio t
      where user_id = '00000000-0000-0000-0000-00000000000b'),
    (select string_agg(t::text, ';') from public.holding t
      where portfolio_id = '10000000-0000-0000-0000-00000000000b'),
    (select string_agg(t::text, ';') from public.watch t
      where user_id = '00000000-0000-0000-0000-00000000000b'));
$$;
create temporary table b_before as select public.test_b_data() as data;

-- Signed-out visitor: permission error for every operation on every collector table.
set local role anon;
select throws_ok(w.statement, '42501', null, 'a visitor cannot run: ' || w.statement)
from (
  select format(s.template, t.name, t.col) as statement
  from (values
      ('profile', 'currency'), ('portfolio', 'name'),
      ('holding', 'quantity'), ('watch', 'variant_id')
    ) as t (name, col),
    (values
      ('select * from public.%1$I'),
      ('insert into public.%1$I default values'),
      ('update public.%1$I set %2$I = %2$I'),
      ('delete from public.%1$I')
    ) as s (template)
) as w;
reset role;

-- Collector A.
set local role authenticated;
set local app.user_id to '00000000-0000-0000-0000-00000000000a';

select results_eq(
  'select user_id from public.profile',
  $$values ('00000000-0000-0000-0000-00000000000a'::uuid)$$,
  'A sees only their own profile'
);
select results_eq(
  'select name from public.portfolio',
  $$values ('A main'::text)$$,
  'A sees only their own portfolios'
);
select results_eq(
  'select id from public.holding',
  $$values ('20000000-0000-0000-0000-00000000000a'::uuid)$$,
  'A sees only their own holdings'
);
select results_eq(
  'select user_id from public.watch',
  $$values ('00000000-0000-0000-0000-00000000000a'::uuid)$$,
  'A sees only their own watches'
);

-- Changing or deleting B's rows affects nothing.
select is_empty(
  $$update public.profile set currency = 'VND' where user_id = '00000000-0000-0000-0000-00000000000b' returning 1$$,
  'A cannot change B''s profile'
);
select is_empty(
  $$update public.portfolio set name = 'taken' where id = '10000000-0000-0000-0000-00000000000b' returning 1$$,
  'A cannot rename B''s portfolio'
);
select is_empty(
  $$delete from public.portfolio where id = '10000000-0000-0000-0000-00000000000b' returning 1$$,
  'A cannot delete B''s portfolio'
);
select is_empty(
  $$update public.holding set quantity = 99 where id = '20000000-0000-0000-0000-00000000000b' returning 1$$,
  'A cannot change B''s holding'
);
select is_empty(
  $$update public.holding set portfolio_id = '10000000-0000-0000-0000-00000000000a' where id = '20000000-0000-0000-0000-00000000000b' returning 1$$,
  'A cannot move B''s holding into their own portfolio'
);
select is_empty(
  $$delete from public.holding where id = '20000000-0000-0000-0000-00000000000b' returning 1$$,
  'A cannot delete B''s holding'
);
select is_empty(
  $$delete from public.watch where user_id = '00000000-0000-0000-0000-00000000000b' returning 1$$,
  'A cannot delete B''s watch'
);

-- Putting rows into B's space is refused.
select throws_ok(
  $$insert into public.holding (portfolio_id, variant_id, condition, quantity) values ('10000000-0000-0000-0000-00000000000b', public.test_variant('Normal'), 'NM', 1)$$,
  '42501', null,
  'A cannot add a holding to B''s portfolio'
);
select throws_ok(
  $$update public.holding set portfolio_id = '10000000-0000-0000-0000-00000000000b' where id = '20000000-0000-0000-0000-00000000000a'$$,
  '42501', null,
  'A cannot move their holding into B''s portfolio'
);
select throws_ok(
  $$insert into public.portfolio (user_id, name) values ('00000000-0000-0000-0000-00000000000b', 'planted')$$,
  '42501', null,
  'A cannot create a portfolio for B'
);
select throws_ok(
  $$insert into public.watch (user_id, variant_id) values ('00000000-0000-0000-0000-00000000000b', public.test_variant('Holofoil'))$$,
  '42501', null,
  'A cannot create a watch for B'
);
select throws_ok(
  $$insert into public.profile (user_id) values ('00000000-0000-0000-0000-00000000000c')$$,
  '42501', null,
  'A cannot create a profile for someone else'
);

-- Operations the permissions table does not list.
select throws_ok(
  $$update public.profile set plan = 'pro'$$,
  '42501', null,
  'a collector cannot change their plan'
);
select throws_ok(
  'delete from public.profile',
  '42501', null,
  'a collector cannot delete a profile'
);
select throws_ok(
  $$update public.profile set user_id = '00000000-0000-0000-0000-00000000000c'$$,
  '42501', null,
  'a collector cannot hand their profile to someone else'
);
select throws_ok(
  $$update public.portfolio set user_id = '00000000-0000-0000-0000-00000000000b'$$,
  '42501', null,
  'a collector cannot hand a portfolio to someone else'
);
select throws_ok(
  'update public.watch set variant_id = variant_id',
  '42501', null,
  'a collector cannot update a watch'
);

-- Everything the permissions table allows on their own rows.
select isnt_empty(
  $$update public.profile set currency = 'VND' returning 1$$,
  'A can change their currency'
);
select lives_ok(
  $$insert into public.portfolio (id, name) values ('10000000-0000-0000-0000-0000000000a2', 'A second')$$,
  'A can create a portfolio without naming themselves'
);
select isnt_empty(
  $$update public.portfolio set name = 'A renamed' where id = '10000000-0000-0000-0000-0000000000a2' returning 1$$,
  'A can rename their portfolio'
);
select lives_ok(
  $$insert into public.holding (id, portfolio_id, variant_id, condition, quantity) values ('20000000-0000-0000-0000-0000000000a2', '10000000-0000-0000-0000-0000000000a2', public.test_variant('Holofoil'), 'NM', 1)$$,
  'A can add a holding'
);
select isnt_empty(
  $$update public.holding set quantity = 3 where id = '20000000-0000-0000-0000-0000000000a2' returning 1$$,
  'A can change their holding'
);
select isnt_empty(
  $$update public.holding set portfolio_id = '10000000-0000-0000-0000-00000000000a' where id = '20000000-0000-0000-0000-0000000000a2' returning 1$$,
  'A can move a holding between their own portfolios'
);
select isnt_empty(
  $$delete from public.holding where id = '20000000-0000-0000-0000-0000000000a2' returning 1$$,
  'A can delete their holding'
);
select isnt_empty(
  $$delete from public.portfolio where id = '10000000-0000-0000-0000-0000000000a2' returning 1$$,
  'A can delete their portfolio'
);
select lives_ok(
  $$insert into public.watch (variant_id) values (public.test_variant('Holofoil'))$$,
  'A can watch a variant'
);
select isnt_empty(
  $$delete from public.watch where variant_id = public.test_variant('Holofoil') returning 1$$,
  'A can stop watching it'
);

-- Collector C has no profile yet.
set local app.user_id to '00000000-0000-0000-0000-00000000000c';

select throws_ok(
  $$insert into public.profile (user_id, plan) values ('00000000-0000-0000-0000-00000000000c', 'pro')$$,
  '42501', null,
  'a collector cannot choose a plan when creating their profile'
);
select lives_ok(
  $$insert into public.profile (user_id, currency) values ('00000000-0000-0000-0000-00000000000c', 'VND')$$,
  'a collector can create their own profile'
);
select results_eq(
  'select plan, currency from public.profile',
  $$values ('free'::text, 'VND'::text)$$,
  'a new profile is on the free plan'
);
reset role;

select is(public.test_b_data(), (select data from b_before), 'nothing of B''s has changed');

select * from finish();
rollback;
