-- Account deletion with the access the app itself has (SCRUM-127). The statement is the one in
-- apps/web/src/lib/auth-server/db.ts.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(9);

insert into public.app_user (id, email, email_verified) values
  ('00000000-0000-0000-0000-0000000000e1', 'e1@example.com', true),
  ('00000000-0000-0000-0000-0000000000e2', 'e2@example.com', true);
insert into public.game (slug, name) values ('testgame', 'Test Game');
insert into public.card_set (game_id, code, name)
  select id, 'ts1', 'Test Set' from public.game where slug = 'testgame';
insert into public.product (set_id, key, type, name)
  select id, 'ts1-1', 'card', 'Test Card' from public.card_set where code = 'ts1';
insert into public.variant (product_id, finish) select id, 'Normal' from public.product where key = 'ts1-1';

-- The sign-up trigger made each account's profile and "Main".
insert into public.holding (portfolio_id, variant_id, condition, quantity)
  select p.id, v.id, 'NM', 1
    from public.portfolio p, public.variant v
    join public.product pr on pr.id = v.product_id
   where p.user_id in ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000e2')
     and pr.key = 'ts1-1';
insert into public.watch (user_id, variant_id)
  select u.id, v.id from public.app_user u, public.variant v
    join public.product pr on pr.id = v.product_id
   where u.email in ('e1@example.com', 'e2@example.com') and pr.key = 'ts1-1';
insert into public.account (user_id, account_id, provider_id, password)
  select id, id::text, 'credential', 'hash' from public.app_user where email in ('e1@example.com', 'e2@example.com');
insert into public.session (user_id, token, expires_at)
  select id, 'token-' || email, now() + interval '1 day' from public.app_user
   where email in ('e1@example.com', 'e2@example.com');
insert into public.verification (identifier, value, expires_at)
  select 'reset-password:' || email, id::text, now() + interval '1 hour' from public.app_user
   where email in ('e1@example.com', 'e2@example.com');

-- One row for every table that holds a collector's data.
create function public.test_rows(uid uuid) returns text language sql as $$
  select concat_ws(',',
    (select count(*) from public.app_user where id = uid),
    (select count(*) from public.session where user_id = uid),
    (select count(*) from public.account where user_id = uid),
    (select count(*) from public.verification where value = uid::text),
    (select count(*) from public.profile where user_id = uid),
    (select count(*) from public.portfolio where user_id = uid),
    (select count(*) from public.holding h join public.portfolio p on p.id = h.portfolio_id where p.user_id = uid),
    (select count(*) from public.watch where user_id = uid));
$$;

select is(public.test_rows('00000000-0000-0000-0000-0000000000e1'), '1,1,1,1,1,1,1,1', 'the first collector has data');
select is(public.test_rows('00000000-0000-0000-0000-0000000000e2'), '1,1,1,1,1,1,1,1', 'so does the second');

set local session authorization tcgdane_app;
set local role app_auth;
select lives_ok(
  $$with links as (
      delete from public.verification where value = '00000000-0000-0000-0000-0000000000e1'
    )
    delete from public.app_user where id = '00000000-0000-0000-0000-0000000000e1'$$,
  'the app deletes the first account'
);
select throws_ok('select 1 from public.holding', '42501', null, 'without being able to read collections');
reset session authorization;

select is(public.test_rows('00000000-0000-0000-0000-0000000000e1'), '0,0,0,0,0,0,0,0', 'nothing of the first is left');
select is_empty(
  $$select 1 from public.holding h left join public.portfolio p on p.id = h.portfolio_id where p.id is null$$,
  'no holding is left behind'
);
select is(public.test_rows('00000000-0000-0000-0000-0000000000e2'), '1,1,1,1,1,1,1,1', 'the second keeps every row');
select is(
  (select token from public.session where user_id = '00000000-0000-0000-0000-0000000000e2'),
  'token-e2@example.com', 'and stays signed in'
);
select is(
  (select count(*)::int from public.variant v join public.product p on p.id = v.product_id where p.key = 'ts1-1'),
  1, 'the catalog is untouched'
);

select * from finish();
rollback;
