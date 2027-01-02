-- The default portfolio: specs/SCRUM-30-portfolio-crud spec.md FR-008 to FR-010.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select no_plan();

insert into public.app_user (id, email, email_verified) values
  ('00000000-0000-0000-0000-0000000000d1', '00d1@example.com', true);

select results_eq(
  $$select name, is_default from public.portfolio where user_id = '00000000-0000-0000-0000-0000000000d1'$$,
  $$values ('Main'::text, true)$$,
  'a new account gets a default "Main"'
);
select throws_ok(
  $$insert into public.portfolio (user_id, name, is_default) values ('00000000-0000-0000-0000-0000000000d1', 'Second default', true)$$,
  '23505', null,
  'an account has at most one default'
);

set local role authenticated;
set local app.user_id to '00000000-0000-0000-0000-0000000000d1';

select is_empty(
  $$delete from public.portfolio where is_default returning 1$$,
  'a collector cannot delete their default portfolio'
);
select isnt_empty(
  $$update public.portfolio set name = 'Vault' where is_default returning 1$$,
  'a collector can rename it'
);
select is_empty(
  $$delete from public.portfolio where name = 'Vault' returning 1$$,
  'it stays protected after a rename'
);
select throws_ok(
  $$update public.portfolio set is_default = false$$,
  '42501', null,
  'a collector cannot remove the mark'
);
select throws_ok(
  $$insert into public.portfolio (name, is_default) values ('Mine', true)$$,
  '42501', null,
  'a collector cannot set the mark on a new portfolio'
);
select lives_ok(
  $$insert into public.portfolio (name) values ('Main')$$,
  'a collector can create another "Main"'
);
select isnt_empty(
  $$delete from public.portfolio where name = 'Main' returning 1$$,
  'and delete it'
);

reset role;
delete from public.app_user where id = '00000000-0000-0000-0000-0000000000d1';
select is_empty(
  $$select 1 from public.portfolio where user_id = '00000000-0000-0000-0000-0000000000d1'$$,
  'account deletion removes the default portfolio'
);

select * from finish();
rollback;
