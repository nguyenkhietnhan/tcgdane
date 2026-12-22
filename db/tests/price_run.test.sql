-- Recorded price runs: SCRUM-86 spec.md FR-001 to FR-003.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(8);

select lives_ok($$select public.record_price_run('t86', date '2026-01-02')$$, 'a run is recorded');
select lives_ok($$select public.record_price_run('t86', date '2026-01-02')$$, 'recording it again is no error');
select results_eq(
  $$select data_date from public.price_run where source = 't86'$$,
  $$values (date '2026-01-02')$$,
  'the date is there once'
);
select throws_ok($$select public.record_price_run(' ', date '2026-01-02')$$, '23514', null, 'a blank source is refused');
select throws_ok($$select public.record_price_run('t86', null)$$, '23502', null, 'a null date is refused');

set local role anon;
select isnt_empty($$select 1 from public.price_run where source = 't86'$$, 'visitors read recorded runs');
select throws_ok($$select public.record_price_run('t86', date '2026-01-03')$$, '42501', null, 'visitors cannot record a run');

set local role service_role;
select lives_ok($$delete from public.price_run where source = 't86'$$, 'server jobs may delete');

select * from finish();
rollback;
