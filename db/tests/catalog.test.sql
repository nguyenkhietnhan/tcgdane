-- Catalog and prices: spec.md User Story 2.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(74);

-- One load, as a server job would run it: insert, or update on conflict, on the
-- keys in contracts/data-access.md "Re-running imports".
create function public.test_load() returns void language sql as $$
  insert into public.game (slug, name) values ('testgame', 'Test Game')
  on conflict (slug) do update set name = excluded.name;

  insert into public.card_set (game_id, code, name, release_date, tcgplayer_group_id)
  select id, 'ts1', 'Test Set', date '2026-01-01', 100 from public.game where slug = 'testgame'
  on conflict (game_id, code) do update set name = excluded.name;

  insert into public.product (set_id, key, type, name, number, rarity, image_url)
  select s.id, p.key, p.type, p.name, p.number, p.rarity, p.image_url
  from public.card_set s,
    (values
      ('ts1-1', 'card', 'Test Card', '1', 'Common', 'https://example.com/1.png'),
      ('ts1-2', 'card', 'Bare Card', '2', null, null),
      ('ts1-box', 'sealed', 'Test Booster Box', null, null, null)
    ) as p (key, type, name, number, rarity, image_url)
  where s.code = 'ts1'
  on conflict (set_id, key) do update set name = excluded.name;

  insert into public.variant (product_id, finish, tcgdex_card_id, tcgplayer_product_id)
  select p.id, v.finish, v.tcgdex_card_id, v.tcgplayer_product_id
  from (values
      ('ts1-1', 'Normal', 'ts1-1', 500),
      ('ts1-1', 'Reverse Holofoil', 'ts1-1', 500),
      ('ts1-2', 'Normal', null, null),
      ('ts1-box', 'Normal', null, 900)
    ) as v (key, finish, tcgdex_card_id, tcgplayer_product_id)
  join public.product p on p.key = v.key
  on conflict (product_id, finish, language, grade_company, grade_value)
  do update set tcgplayer_product_id = excluded.tcgplayer_product_id;

  insert into public.price_point (variant_id, source, effective_date, market_price_usd)
  select v.id, 'tcgcsv', d.effective_date, d.price
  from public.variant v
  join public.product p on p.id = v.product_id,
    (values (date '2026-03-01', 1.25), (date '2026-03-10', 2.50)) as d (effective_date, price)
  where p.key = 'ts1-1' and v.finish = 'Normal'
  on conflict (variant_id, source, effective_date)
  do update set market_price_usd = excluded.market_price_usd;

  insert into public.price_check (variant_id, source, last_checked_on)
  select v.id, 'tcgcsv', current_date
  from public.variant v
  join public.product p on p.id = v.product_id
  where p.key = 'ts1-1' and v.finish = 'Normal'
  on conflict (variant_id, source) do update set last_checked_on = excluded.last_checked_on;
$$;

create function public.test_counts() returns text language sql as $$
  select concat_ws(',',
    (select count(*) from public.game),
    (select count(*) from public.card_set),
    (select count(*) from public.product),
    (select count(*) from public.variant),
    (select count(*) from public.price_point),
    (select count(*) from public.price_check));
$$;

create function public.test_variant(product_key text, variant_finish text)
returns bigint language sql as $$
  select v.id from public.variant v
  join public.product p on p.id = v.product_id
  where p.key = product_key and v.finish = variant_finish and v.grade_company is null;
$$;

select is(
  (select name from public.game where slug = 'pokemon'),
  'Pokémon',
  'the migrations add the Pokémon game'
);

set local role service_role;
select lives_ok('select public.test_load()', 'a server job can load catalog and prices');
reset role;

-- Scenario 1: one product, two variants, each with its own price.
select is(
  (select count(*) from public.variant v join public.product p on p.id = v.product_id where p.key = 'ts1-1'),
  2::bigint,
  'a card with two finishes is one product with two variants'
);
select lives_ok(
  $$insert into public.price_point values (public.test_variant('ts1-1', 'Reverse Holofoil'), 'tcgcsv', '2026-03-01', 3.00)$$,
  'the second finish carries its own price'
);

-- Scenario 2
select is(
  (select count(*) from public.variant where tcgplayer_product_id = 500),
  2::bigint,
  'two finishes can share one marketplace product ID'
);

-- Scenario 3
select is(
  (select count(*) from public.product where key = 'ts1-2' and rarity is null and image_url is null),
  1::bigint,
  'a card without rarity or image is accepted'
);
select is(
  (select count(*) from public.variant where id = public.test_variant('ts1-2', 'Normal') and tcgplayer_product_id is null),
  1::bigint,
  'a variant without a marketplace product ID is accepted'
);
select is(
  (select count(*) from public.product where key = 'ts1-box' and number is null),
  1::bigint,
  'a sealed product without a card number is accepted'
);

-- Scenario 4 and SC-004: a second load adds nothing.
create temporary table counts_before as select public.test_counts() as counts;
grant select on counts_before to service_role;
set local role service_role;
select lives_ok('select public.test_load()', 'the same data can be loaded again');
reset role;
select is(public.test_counts(), (select counts from counts_before), 'loading twice leaves row counts unchanged');
select throws_ok(
  $$insert into public.price_point values (public.test_variant('ts1-1', 'Normal'), 'tcgcsv', '2026-03-01', 9.99)$$,
  '23505', null,
  'a second price for the same variant, date and source is refused'
);
select lives_ok(
  $$insert into public.price_point values (public.test_variant('ts1-1', 'Normal'), 'tcgdex', '2026-03-01', 1.30)$$,
  'another source can price the same variant and date'
);
select throws_ok(
  $$insert into public.variant (product_id, finish) select product_id, finish from public.variant where id = public.test_variant('ts1-1', 'Normal')$$,
  '23505', null,
  'a duplicate ungraded variant is refused even though its grade is empty'
);

-- Scenario 5
select throws_ok(
  $$insert into public.price_point (variant_id, effective_date, market_price_usd) values (public.test_variant('ts1-1', 'Normal'), '2026-04-01', 1)$$,
  '23502', null,
  'a price without a source is refused'
);
select throws_ok(
  $$insert into public.price_point values (public.test_variant('ts1-1', 'Normal'), ' ', '2026-04-01', 1)$$,
  '23514', null,
  'a price with a blank source is refused'
);
select throws_ok(
  $$insert into public.price_point values (public.test_variant('ts1-1', 'Normal'), 'tcgcsv', '2026-04-01', -0.01)$$,
  '23514', null,
  'a negative price is refused'
);
select throws_ok(
  $$insert into public.price_point values (public.test_variant('ts1-1', 'Normal'), 'tcgcsv', '2026-04-01', 'NaN')$$,
  '23514', null,
  'a price that is not a number is refused'
);

-- Scenario 6 and price on a past date.
select is(
  (select market_price_usd from public.price_point
   where variant_id = public.test_variant('ts1-1', 'Normal') and source = 'tcgcsv' and effective_date <= current_date
   order by effective_date desc limit 1),
  2.50,
  'the last saved price is the current price'
);
select is(
  (select last_checked_on from public.price_check
   where variant_id = public.test_variant('ts1-1', 'Normal') and source = 'tcgcsv'),
  current_date,
  'today shows as the last check'
);
select is(
  (select market_price_usd from public.price_point
   where variant_id = public.test_variant('ts1-1', 'Normal') and source = 'tcgcsv' and effective_date <= '2026-03-09'
   order by effective_date desc limit 1),
  1.25,
  'a day without a record has the most recent earlier price'
);
select is_empty(
  $$select 1 from public.price_point
    where variant_id = public.test_variant('ts1-1', 'Normal') and source = 'tcgcsv' and effective_date <= '2026-02-28'$$,
  'there is no price before the first record'
);

-- Variant identity and field rules.
select lives_ok(
  $$insert into public.variant (product_id, finish, language) select product_id, finish, 'ja' from public.variant where id = public.test_variant('ts1-1', 'Normal')$$,
  'another language is another variant'
);
select lives_ok(
  $$insert into public.variant (product_id, finish, grade_company, grade_value) select product_id, finish, 'PSA', 9.5 from public.variant where id = public.test_variant('ts1-1', 'Normal')$$,
  'a graded copy is another variant'
);
select throws_ok(
  $$insert into public.variant (product_id, finish, grade_company) select product_id, finish, 'CGC' from public.variant where id = public.test_variant('ts1-1', 'Normal')$$,
  '23514', null,
  'a grading company without a grade is refused'
);
select throws_ok(
  $$insert into public.product (set_id, key, type, name) select id, 'ts1-x', 'other', 'X' from public.card_set where code = 'ts1'$$,
  '23514', null,
  'a product is a card or sealed'
);
select throws_ok(
  $$insert into public.game (slug, name) values ('blank', '  ')$$,
  '23514', null,
  'a blank name is refused'
);

-- Scenario 7: anyone reads.
set local role anon;
select isnt_empty(format('select 1 from public.%I', t), format('a visitor can read %s', t))
from unnest(array['game', 'card_set', 'product', 'variant', 'price_point', 'price_check']) as t;
reset role;

set local role authenticated;
select isnt_empty(format('select 1 from public.%I', t), format('a collector can read %s', t))
from unnest(array['game', 'card_set', 'product', 'variant', 'price_point', 'price_check']) as t;
reset role;

-- Scenario 7: only server jobs write.
set local role anon;
select throws_ok(w.statement, '42501', null, 'a visitor cannot run: ' || w.statement)
from (
  select format(s.template, t.name, t.col) as statement
  from (values
      ('game', 'name'), ('card_set', 'name'), ('product', 'name'),
      ('variant', 'finish'), ('price_point', 'source'), ('price_check', 'source')
    ) as t (name, col),
    (values
      ('insert into public.%1$I default values'),
      ('update public.%1$I set %2$I = %2$I'),
      ('delete from public.%1$I')
    ) as s (template)
) as w;
reset role;

set local role authenticated;
select throws_ok(w.statement, '42501', null, 'a collector cannot run: ' || w.statement)
from (
  select format(s.template, t.name, t.col) as statement
  from (values
      ('game', 'name'), ('card_set', 'name'), ('product', 'name'),
      ('variant', 'finish'), ('price_point', 'source'), ('price_check', 'source')
    ) as t (name, col),
    (values
      ('insert into public.%1$I default values'),
      ('update public.%1$I set %2$I = %2$I'),
      ('delete from public.%1$I')
    ) as s (template)
) as w;
reset role;

select * from finish();
rollback;
