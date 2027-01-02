-- Our own copy of the images: SCRUM-130 spec.md FR-005 and FR-006.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(4);

insert into public.game (slug, name) values ('testgame', 'Test Game');
insert into public.card_set (game_id, code, name)
  select id, 'ts1', 'Test Set' from public.game where slug = 'testgame';
insert into public.product (set_id, key, type, name, number, image_url, image_key)
  select id, k.key, 'card', k.name, k.number, k.url, k.copy from public.card_set,
    (values ('ts1-1', 'Alphamon', '1', 'https://example.com/1.webp', 'tcgdex/1.webp'),
            ('ts1-2', 'Betamon', '2', 'https://example.com/2.webp', null)) as k (key, name, number, url, copy)
   where code = 'ts1';

set local role anon;
select results_eq(
  $$select image_url from public.list_set_cards('testgame', 'ts1')$$,
  $$values ('tcgdex/1.webp'), (null::text)$$,
  'a set page gets the copy, never the source address'
);
select is((select image_url from public.search_cards('Alphamon')), 'tcgdex/1.webp', 'so does search');
select is((select image_url from public.search_cards('Betamon')), null, 'and nothing without a copy');
select throws_ok($$update public.product set image_key = 'x'$$, '42501', null, 'a visitor cannot change a copy');
reset role;

select * from finish();
rollback;
