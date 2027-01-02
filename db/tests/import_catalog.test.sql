-- Catalog import functions: SCRUM-21 spec.md User Stories 1 to 3.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select plan(45);

-- Sets
select is(public.import_catalog_set('ic1', 'Import Set', date '2026-01-01'), 'added',
  'a new set is added');
select is(public.import_catalog_set('ic1', 'Import Set', date '2026-01-01'), 'unchanged',
  'the same set again is unchanged');
select is(public.import_catalog_set('ic1', 'Import Set Renamed', date '2026-01-01'), 'updated',
  'a changed set name is updated');
select is((select count(*)::int from public.card_set where code = 'ic1'), 1,
  'the set exists once');

-- Cards
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-1","name":"Card One","number":"1","rarity":"Rare",
   "image_url":"https://example.com/1/high.webp","tcgdex_card_id":"ic1-1",
   "variants":[{"finish":"Normal","tcgplayer_product_id":500},
               {"finish":"Reverse Holofoil","tcgplayer_product_id":500},
               {"finish":"Holofoil","tcgplayer_product_id":null}]}
$j$::jsonb), 'added', 'a new card is added');
select is((select count(*)::int from public.variant v join public.product p on p.id = v.product_id
           where p.key = 'ic1-1'), 3, 'one variant per finish');
select is((select tcgplayer_product_id from public.variant v join public.product p on p.id = v.product_id
           where p.key = 'ic1-1' and v.finish = 'Holofoil'), null,
  'a variant without a product ID keeps it empty');
select is((select language from public.variant v join public.product p on p.id = v.product_id
           where p.key = 'ic1-1' and v.finish = 'Normal'), 'en', 'language is en');

select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-1","name":"Card One","number":"1","rarity":"Rare",
   "image_url":"https://example.com/1/high.webp","tcgdex_card_id":"ic1-1",
   "variants":[{"finish":"Normal","tcgplayer_product_id":500},
               {"finish":"Reverse Holofoil","tcgplayer_product_id":500},
               {"finish":"Holofoil","tcgplayer_product_id":null}]}
$j$::jsonb), 'unchanged', 'the same card again is unchanged');

select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-1","name":"Card One","number":"1","rarity":"Rare Holo",
   "image_url":"https://example.com/1/high.webp","tcgdex_card_id":"ic1-1",
   "variants":[{"finish":"Normal","tcgplayer_product_id":500},
               {"finish":"Reverse Holofoil","tcgplayer_product_id":500},
               {"finish":"Holofoil","tcgplayer_product_id":null}]}
$j$::jsonb), 'updated', 'a changed rarity is updated');
select is((select rarity from public.product where key = 'ic1-1'), 'Rare Holo',
  'the new rarity is stored');

select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-1","name":"Card One","number":"1","rarity":"Rare Holo",
   "image_url":"https://example.com/1/high.webp","tcgdex_card_id":"ic1-1",
   "variants":[{"finish":"Normal","tcgplayer_product_id":500},
               {"finish":"Reverse Holofoil","tcgplayer_product_id":500},
               {"finish":"Holofoil","tcgplayer_product_id":777}]}
$j$::jsonb), 'updated', 'a product ID found later is updated');
select is((select tcgplayer_product_id from public.variant v join public.product p on p.id = v.product_id
           where p.key = 'ic1-1' and v.finish = 'Holofoil'), 777, 'the new product ID is stored');

-- A run that finds no product ID keeps the stored one
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-1","name":"Card One","number":"1","rarity":"Rare Holo",
   "image_url":"https://example.com/1/high.webp","tcgdex_card_id":"ic1-1",
   "variants":[{"finish":"Normal","tcgplayer_product_id":null},
               {"finish":"Reverse Holofoil","tcgplayer_product_id":500},
               {"finish":"Holofoil","tcgplayer_product_id":777}]}
$j$::jsonb), 'unchanged', 'a missing product ID in a later run changes nothing');
select is((select tcgplayer_product_id from public.variant v join public.product p on p.id = v.product_id
           where p.key = 'ic1-1' and v.finish = 'Normal'), 500, 'and the stored product ID is kept');

select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-2","name":"Bare Card","number":"2","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-2",
   "variants":[{"finish":"Normal","tcgplayer_product_id":null}]}
$j$::jsonb), 'added', 'a card with no rarity, image or product ID is added');
select is((select rarity is null and image_url is null from public.product where key = 'ic1-2'), true,
  'its rarity and image stay empty');

-- Failures write nothing
select throws_ok($j$select public.import_catalog_card(
  '{"set_code":"ic1","key":"ic1-3","name":"No Variants","number":"3","variants":[]}'::jsonb)$j$,
  'a card needs at least one variant', 'a card without variants is refused');
select is((select count(*)::int from public.product where key = 'ic1-3'), 0,
  'and nothing is written for it');
select throws_ok($j$select public.import_catalog_card(
  '{"set_code":"nope","key":"x-1","name":"X","number":"1","variants":[{"finish":"Normal"}]}'::jsonb)$j$,
  'unknown set nope', 'an unknown set is refused');
select throws_ok($j$select public.import_catalog_card(
  '{"set_code":"ic1","key":"ic1-4","name":" ","number":"4","variants":[{"finish":"Normal"}]}'::jsonb)$j$,
  '23514', null, 'an invalid value is refused');
select is((select count(*)::int from public.product where key = 'ic1-4'), 0,
  'and the card is not left half-written');

-- SCRUM-80: a stored ID of another printing is cleared
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-5","name":"Stamped Card","number":"5","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-5",
   "variants":[{"finish":"Normal","tcgplayer_product_id":900},
               {"finish":"Holofoil","tcgplayer_product_id":901}]}
$j$::jsonb), 'added', 'a card with wrong product IDs is stored');
insert into public.price_point (variant_id, source, effective_date, market_price_usd)
select v.id, 'test', date '2026-01-01', 1.00
  from public.variant v join public.product p on p.id = v.product_id
 where p.key = 'ic1-5' and v.finish = 'Normal';
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-5","name":"Stamped Card","number":"5","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-5",
   "variants":[{"finish":"Normal","tcgplayer_product_id":null,"rejected_tcgplayer_product_ids":[900]},
               {"finish":"Holofoil","tcgplayer_product_id":null,"rejected_tcgplayer_product_ids":[555]}]}
$j$::jsonb), 'updated', 'a rejected stored ID counts as a change');
select is((select tcgplayer_product_id from public.variant v join public.product p on p.id = v.product_id
           where p.key = 'ic1-5' and v.finish = 'Normal'), null,
  'the rejected ID is cleared');
select is((select tcgplayer_product_id from public.variant v join public.product p on p.id = v.product_id
           where p.key = 'ic1-5' and v.finish = 'Holofoil'), 901,
  'a stored ID that is not rejected is kept');
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-5","name":"Stamped Card","number":"5","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-5",
   "variants":[{"finish":"Normal","tcgplayer_product_id":null,"rejected_tcgplayer_product_ids":[900]},
               {"finish":"Holofoil","tcgplayer_product_id":null,"rejected_tcgplayer_product_ids":[555]}]}
$j$::jsonb), 'unchanged', 'importing again changes nothing');
select is((select count(*)::int from public.price_point q
             join public.variant v on v.id = q.variant_id
             join public.product p on p.id = v.product_id
            where p.key = 'ic1-5'), 1, 'a saved price is not removed');
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-5","name":"Stamped Card","number":"5","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-5",
   "variants":[{"finish":"Normal","tcgplayer_product_id":902},
               {"finish":"Holofoil","tcgplayer_product_id":903,"rejected_tcgplayer_product_ids":[901]}]}
$j$::jsonb), 'updated', 'a right ID replaces a wrong one');
select is((select tcgplayer_product_id from public.variant v join public.product p on p.id = v.product_id
           where p.key = 'ic1-5' and v.finish = 'Holofoil'), 903,
  'the right ID is stored');

-- SCRUM-82: an ID the price data named is never cleared as another printing's
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-6","name":"Priced Card","number":"6","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-6",
   "variants":[{"finish":"Normal","tcgplayer_product_id":222}]}
$j$::jsonb), 'added', 'a card is stored with an unmarked ID');
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-6","name":"Priced Card","number":"6","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-6",
   "variants":[{"finish":"Normal","tcgplayer_product_id":222,"tcgplayer_id_from_price":true}]}
$j$::jsonb), 'updated', 'price data naming the same ID marks it');
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-6","name":"Priced Card","number":"6","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-6",
   "variants":[{"finish":"Normal","tcgplayer_product_id":null,"rejected_tcgplayer_product_ids":[222]}]}
$j$::jsonb), 'unchanged', 'a marked ID survives a run without prices');
select results_eq(
  $q$select v.tcgplayer_product_id, v.tcgplayer_id_from_price
       from public.variant v join public.product p on p.id = v.product_id
      where p.key = 'ic1-6'$q$,
  $q$values (222, true)$q$, 'the ID and its mark are kept');
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-6","name":"Priced Card","number":"6","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-6",
   "variants":[{"finish":"Normal","tcgplayer_product_id":222}]}
$j$::jsonb), 'unchanged', 'the same ID from the details keeps the mark');
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-6","name":"Priced Card","number":"6","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-6",
   "variants":[{"finish":"Normal","tcgplayer_product_id":444,"tcgplayer_id_from_price":true}]}
$j$::jsonb), 'updated', 'a new price ID replaces a marked one');
select results_eq(
  $q$select v.tcgplayer_product_id, v.tcgplayer_id_from_price
       from public.variant v join public.product p on p.id = v.product_id
      where p.key = 'ic1-6'$q$,
  $q$values (444, true)$q$, 'and is marked');
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-6","name":"Priced Card","number":"6","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-6",
   "variants":[{"finish":"Normal","tcgplayer_product_id":555}]}
$j$::jsonb), 'updated', 'a different ID from the details replaces it');
select results_eq(
  $q$select v.tcgplayer_product_id, v.tcgplayer_id_from_price
       from public.variant v join public.product p on p.id = v.product_id
      where p.key = 'ic1-6'$q$,
  $q$values (555, false)$q$, 'and is not marked');
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-6","name":"Priced Card","number":"6","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-6",
   "variants":[{"finish":"Normal","tcgplayer_product_id":null,"rejected_tcgplayer_product_ids":[555]}]}
$j$::jsonb), 'updated', 'an unmarked rejected ID is removed');
select results_eq(
  $q$select v.tcgplayer_product_id, v.tcgplayer_id_from_price
       from public.variant v join public.product p on p.id = v.product_id
      where p.key = 'ic1-6'$q$,
  $q$values (null::integer, false)$q$, 'leaving no ID and no mark');
select is(public.import_catalog_card($j$
  {"set_code":"ic1","key":"ic1-6","name":"Priced Card","number":"6","rarity":null,
   "image_url":null,"tcgdex_card_id":"ic1-6",
   "variants":[{"finish":"Normal","tcgplayer_product_id":null,"rejected_tcgplayer_product_ids":[555]}]}
$j$::jsonb), 'unchanged', 'importing again changes nothing');
select is((select column_default from information_schema.columns
            where table_schema = 'public' and table_name = 'variant'
              and column_name = 'tcgplayer_id_from_price'), 'false',
  'existing rows start unmarked');

-- Access
select is(
  (select bool_or(has_function_privilege(r, f, 'execute'))
     from unnest(array['anon', 'authenticated']) r,
          unnest(array['public.import_catalog_set(text, text, date, text)',
                       'public.import_catalog_card(jsonb)']) f),
  false, 'visitors and collectors cannot run the import functions');
select is(
  (select bool_and(has_function_privilege('service_role', f, 'execute'))
     from unnest(array['public.import_catalog_set(text, text, date, text)',
                       'public.import_catalog_card(jsonb)']) f),
  true, 'the service role can run them');

select * from finish();
rollback;
