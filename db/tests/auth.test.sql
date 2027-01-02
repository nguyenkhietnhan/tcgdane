-- Sign-in tables (SCRUM-126): only the role app_auth reaches them.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select no_plan();

set local session authorization tcgdane_app;
set local role app_auth;
select lives_ok(
  $$insert into public.app_user (id, email) values ('00000000-0000-0000-0000-0000000000d1', 'd1@example.com')$$,
  'sign-in creates an account'
);
select lives_ok(
  $$insert into public.account (user_id, account_id, provider_id, password)
    values ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000d1', 'credential', 'hash')$$,
  'and stores a way of signing in'
);
select lives_ok(
  $$insert into public.session (user_id, token, expires_at)
    values ('00000000-0000-0000-0000-0000000000d1', 't1', now() + interval '1 day')$$,
  'and a session'
);
select throws_ok('select 1 from public.portfolio', '42501', null, 'sign-in cannot read collections');
select throws_ok('select 1 from public.game', '42501', null, 'nor the catalog');
select throws_ok(
  $$insert into public.app_user (email) values ('D1@example.com')$$,
  '23505', null, 'one account per email, whatever the letter case'
);

set local role authenticated;
select throws_ok('select 1 from public.session', '42501', null, 'a collector cannot read sessions');
select throws_ok('select 1 from public.account', '42501', null, 'nor password hashes');
set local role anon;
select throws_ok('select 1 from public.verification', '42501', null, 'a visitor cannot read reset links');
reset session authorization;

select is(
  (select count(*)::int from public.portfolio where user_id = '00000000-0000-0000-0000-0000000000d1'),
  1, 'the new account still gets its portfolio'
);
delete from public.app_user where id = '00000000-0000-0000-0000-0000000000d1';
select is(
  (select count(*)::int from public.session) + (select count(*)::int from public.account),
  0, 'deleting the account removes its sessions and sign-in methods'
);

select * from finish();
rollback;
