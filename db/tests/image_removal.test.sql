-- The removal mark of a card image or set logo: SCRUM-163 data-model.md.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(5);

select has_column('public', 'product', 'image_removed_at', 'a card records its removal');
select has_column('public', 'card_set', 'logo_removed_at', 'a set records its removal');

set local role anon;
select throws_ok($$update public.product set image_removed_at = null$$, '42501', null, 'a visitor cannot undo a card removal');
select throws_ok($$update public.card_set set logo_removed_at = null$$, '42501', null, 'nor a logo removal');
reset role;

set local role service_role;
select lives_ok($$update public.product set image_removed_at = null, image_removed_key = null$$, 'the job can');
reset role;

select * from finish();
rollback;
