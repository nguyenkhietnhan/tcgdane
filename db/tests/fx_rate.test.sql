-- Daily exchange rates (SCRUM-27): who may read and write, and what a rate may be.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(8);

delete from public.fx_rate;

set local role service_role;
select lives_ok(
  $$insert into public.fx_rate values ('2026-01-01', 26000.5, 'currency-api')$$,
  'the job can store a rate'
);
select throws_ok(
  $$insert into public.fx_rate values ('2026-01-01', 1, 'currency-api')$$,
  '23505', null, 'one rate per date'
);
select throws_ok(
  $$insert into public.fx_rate values ('2026-01-02', 0, 'currency-api')$$,
  '23514', null, 'a rate is above zero'
);
select throws_ok(
  $$insert into public.fx_rate values ('2026-01-02', 'NaN', 'currency-api')$$,
  '23514', null, 'a rate is a number'
);
select throws_ok(
  $$insert into public.fx_rate values ('2026-01-02', 26000, ' ')$$,
  '23514', null, 'a rate has a source'
);

set local role anon;
select results_eq(
  'select usd_vnd from public.fx_rate',
  'values (26000.500000::numeric(14,6))',
  'visitors can read rates'
);
select throws_ok(
  $$insert into public.fx_rate values ('2026-01-03', 1, 'x')$$,
  '42501', null, 'visitors cannot write rates'
);

set local role authenticated;
select throws_ok(
  $$update public.fx_rate set usd_vnd = 1$$,
  '42501', null, 'collectors cannot change rates'
);

select * from finish();
rollback;
