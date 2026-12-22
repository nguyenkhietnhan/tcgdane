-- delete_portfolio: specs/SCRUM-87-delete-portfolio-atomic. The concurrent cases need two
-- sessions and are in scripts/check-delete-portfolio-race.sh.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select no_plan();

insert into public.app_user (id, email, email_verified) values
  ('00000000-0000-0000-0000-0000000000e1', '00e1@example.com', true),
  ('00000000-0000-0000-0000-0000000000e2', '00e2@example.com', true),
  ('00000000-0000-0000-0000-0000000000e3', '00e3@example.com', false);
delete from public.portfolio;

insert into public.portfolio (id, user_id, name, is_default) values
  ('10000000-0000-0000-0000-0000000000e0', '00000000-0000-0000-0000-0000000000e1', 'Main', true),
  ('10000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000e1', 'Empty', false),
  ('10000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-0000000000e1', 'Full', false),
  ('10000000-0000-0000-0000-0000000000e3', '00000000-0000-0000-0000-0000000000e2', 'Theirs', false),
  ('10000000-0000-0000-0000-0000000000e4', '00000000-0000-0000-0000-0000000000e3', 'Unverified', false),
  ('10000000-0000-0000-0000-0000000000e5', '00000000-0000-0000-0000-0000000000e3', 'Main', true);

insert into public.game (slug, name) values ('testgame87', 'Test Game');
insert into public.card_set (game_id, code, name)
  select id, 'ts87', 'Test Set' from public.game where slug = 'testgame87';
insert into public.product (set_id, key, type, name)
  select id, 'box87', 'sealed', 'Box' from public.card_set where code = 'ts87';
insert into public.variant (product_id, finish)
  select id, 'Normal' from public.product where key = 'box87';
insert into public.holding (portfolio_id, variant_id, quantity)
  select '10000000-0000-0000-0000-0000000000e2', v.id, 1
  from public.variant v join public.product p on p.id = v.product_id, generate_series(1, 2)
  where p.key = 'box87';

select ok(
  not has_function_privilege('anon', 'public.delete_portfolio(uuid, integer)', 'execute'),
  'visitors cannot call it'
);
select ok(
  not (select prosecdef from pg_proc where proname = 'delete_portfolio'),
  'it runs with the caller''s rights'
);

set local role authenticated;
set local app.user_id to '00000000-0000-0000-0000-0000000000e1';

select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e2', 0),
  '{"status": "confirm", "holdings": 2}'::jsonb,
  'holdings that were not confirmed stop the delete'
);
select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e2', 1) ->> 'status', 'confirm',
  'fewer confirmed than held stops the delete'
);
select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e2', null) ->> 'status', 'confirm',
  'no count counts as 0'
);
select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e2', -5) ->> 'status', 'confirm',
  'a negative count counts as 0'
);
select is((select count(*) from public.holding), 2::bigint, 'nothing was removed');

select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e2', 3) ->> 'status', 'deleted',
  'a count that covers the holdings deletes'
);
select is((select count(*) from public.holding), 0::bigint, 'and removes the holdings');
select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e1', 0) ->> 'status', 'deleted',
  'an empty portfolio is deleted without a count'
);
select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e1', 0) ->> 'status', 'gone',
  'a deleted portfolio is gone'
);
select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e3', 100) ->> 'status', 'gone',
  'another collector''s portfolio is not there'
);
select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e0', 100) ->> 'status', 'default',
  'the default portfolio is refused'
);

set local app.user_id to '00000000-0000-0000-0000-0000000000e3';
select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e4', 0) ->> 'status', 'refused',
  'an unverified collector is refused'
);
select is(
  public.delete_portfolio('10000000-0000-0000-0000-0000000000e5', 0) ->> 'status', 'default',
  'and hears that their default cannot be deleted'
);

reset role;
select results_eq(
  $$select name from public.portfolio order by name$$,
  $$values ('Main'::text), ('Main'), ('Theirs'), ('Unverified')$$,
  'only the confirmed deletes happened'
);

select * from finish();
rollback;
