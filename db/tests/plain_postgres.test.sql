-- What replaces Supabase on plain PostgreSQL (SCRUM-123): the current user setting, app_user,
-- the local app login, row-level security, extensions and accent folding.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select no_plan();

insert into public.app_user (id, email, email_verified) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com', true),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com', true);

select throws_ok(
  $$insert into public.app_user (email) values ('A@Example.com')$$,
  '23505', null,
  'an email is used once, whatever its case'
);

-- The signed-in user.
select is(app.current_user_id(), null, 'no user when the setting was never made');
set local app.user_id to '';
select is(app.current_user_id(), null, 'no user when the setting is empty');

set local role authenticated;
select is_empty('select 1 from public.app_user', 'no user: no account is visible');
select is_empty('select 1 from public.portfolio', 'no user: no portfolio is visible');

set local app.user_id to '00000000-0000-0000-0000-00000000000a';
select results_eq(
  'select email from public.app_user', $$values ('a@example.com'::text)$$,
  'a collector reads only their own account'
);
select throws_ok(
  $$update public.app_user set email_verified = true$$,
  '42501', null,
  'a collector cannot change their account'
);
reset role;

set local role anon;
select throws_ok('select 1 from public.app_user', '42501', null, 'a visitor cannot read accounts');
reset role;

-- The roles.
select is(
  (select count(*)::int from pg_roles
    where rolname in ('anon', 'authenticated', 'service_role') and not rolcanlogin and not rolsuper),
  3, 'the three roles exist and cannot log in'
);
select is(
  (select rolbypassrls from pg_roles where rolname = 'service_role'), true,
  'server jobs are not limited by row-level security'
);

-- The data jobs' login.
select results_eq(
  $$select r.rolname::text collate "default" from pg_auth_members m
      join pg_roles r on r.oid = m.roleid
      join pg_roles u on u.oid = m.member
     where u.rolname = 'tcgdane_jobs' and not u.rolsuper and not u.rolinherit$$,
  $$values ('service_role')$$,
  'the job login may switch to service_role only'
);

-- The login the app uses.
select results_eq(
  $$select rolsuper, rolbypassrls, rolinherit, rolcanlogin from pg_roles where rolname = 'tcgdane_app'$$,
  $$values (false, false, false, true)$$,
  'the app login is an ordinary role that inherits nothing'
);
select results_eq(
  $$select r.rolname::text collate "default" from pg_auth_members m
      join pg_roles r on r.oid = m.roleid
      join pg_roles u on u.oid = m.member
     where u.rolname = 'tcgdane_app' order by 1$$,
  $$values ('anon'), ('app_auth'), ('authenticated')$$,
  'the app login may switch to anon, authenticated and app_auth only'
);
set local session authorization tcgdane_app;
select throws_ok('select 1 from public.game', '42501', null, 'without switching role it reads nothing');
select throws_ok('select 1 from public.portfolio', '42501', null, 'not even private tables');
set local role authenticated;
select lives_ok('select 1 from public.game', 'after switching role it reads the catalog');
reset role;
reset session authorization;

-- Every table, in every schema of ours.
select is_empty(
  $$select n.nspname, c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where c.relkind in ('r', 'p') and n.nspname in ('public', 'app') and not c.relrowsecurity$$,
  'row-level security is on every table'
);
select is_empty(
  $$select extname from pg_extension where extname not in ('plpgsql', 'pg_trgm', 'pgcrypto', 'pgtap')$$,
  'no other extension is installed'
);

-- Search text.
select is(public.search_text('POKÉMON'), 'pokemon', 'accents and case are ignored');
select is(public.search_text('Farfetch’d'), 'farfetch''d', 'a curly apostrophe is a straight one');
select is(public.search_text('‘a’'), '''a''', 'so is a left one');

select * from finish();
rollback;
