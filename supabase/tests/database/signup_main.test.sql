-- Every new account has a profile and exactly one portfolio "Main": spec.md User Story 4 (SCRUM-18).
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users (id) values
  ('00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000c2');

select results_eq(
  $$select name from public.portfolio where user_id = '00000000-0000-0000-0000-0000000000c1'$$,
  $$values ('Main')$$,
  'a new account has exactly one portfolio, named Main'
);

select results_eq(
  $$select plan, currency from public.profile where user_id = '00000000-0000-0000-0000-0000000000c1'$$,
  $$values ('free', 'USD')$$,
  'a new account has a free USD profile'
);

select is(
  (select count(*)::int from public.portfolio where user_id = '00000000-0000-0000-0000-0000000000c2'),
  1,
  'a second account gets its own Main'
);

-- All or nothing: if the profile cannot be made, the account is not made.
alter table public.profile add constraint test_block check (user_id <> '00000000-0000-0000-0000-0000000000c3');
select throws_ok(
  $$insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000c3')$$,
  '23514', null,
  'a failing profile insert stops the sign-up'
);
select is_empty(
  $$select 1 from auth.users where id = '00000000-0000-0000-0000-0000000000c3'$$,
  'no half-created account is left behind'
);
alter table public.profile drop constraint test_block;

-- The trigger function is not reachable through the API.
select is(
  (select count(*)::int from unnest(array['anon', 'authenticated']) r
    where has_function_privilege(r, 'public.handle_new_user()', 'execute')),
  0,
  'visitors and collectors cannot call handle_new_user'
);

select * from finish();
rollback;
