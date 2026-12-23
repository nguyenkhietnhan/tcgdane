// Test data for the local database (SCRUM-124): about the size of the real catalog, with prices
// and USD/VND rates. Run: npm run db:seed. It only ever connects to the database on this computer,
// does nothing when the test data is already there, and refuses a database with another catalog.

import { localAdminUrl } from "../src/lib/db-migrate/index.ts";
import { withClient } from "./db-shared.ts";

const SETS = 100;
const CARDS_PER_SET = 200;

const SEED_SQL = `
  insert into public.card_set (game_id, code, name, release_date, era)
  select g.id, 'seed-' || lpad(n::text, 3, '0'),
         (array['Base', 'Jungle', 'Fossil', 'Paldea', 'Obsidian', 'Crown', 'Sword', 'Scarlet'])[1 + n % 8]
           || ' Test Set ' || n,
         current_date - (n * 30),
         'Test Era ' || (1 + (n - 1) / 25)
    from generate_series(1, ${SETS}) n, public.game g
   where g.slug = 'pokemon';

  insert into public.product (set_id, key, type, name, number, rarity)
  select s.id, n::text, 'card',
         (array['Pikachu', 'Charizard', 'Mewtwo', 'Eevee', 'Bulbasaur', 'Squirtle', 'Gengar', 'Snorlax',
                'Lucario', 'Rayquaza', 'Gyarados', 'Magikarp', 'Arcanine', 'Umbreon', 'Professor', 'Iono',
                'Energy', 'Trainer', 'Dragonite'])[1 + n % 19]
           || (array['', '', ' ex', ' V', ' VMAX'])[1 + n % 5],
         lpad(n::text, 3, '0'),
         (array['Common', 'Uncommon', 'Rare'])[1 + n % 3]
    from public.card_set s, generate_series(1, ${CARDS_PER_SET}) n
   where s.code like 'seed-%';

  insert into public.variant (product_id, finish)
  select p.id, f.finish
    from public.product p
    join public.card_set s on s.id = p.set_id
    cross join (values ('Normal'), ('Holofoil')) f(finish)
   where s.code like 'seed-%' and (f.finish = 'Normal' or p.id % 3 = 0);

  -- A price every third day for the last month.
  insert into public.price_point (variant_id, source, effective_date, market_price_usd)
  select v.id, 'tcgcsv', current_date - d, round((1 + (v.id % 500) / 10.0 + (d % 7) / 10.0)::numeric, 2)
    from public.variant v
    join public.product p on p.id = v.product_id
    join public.card_set s on s.id = p.set_id
    cross join generate_series(0, 30, 3) d
   where s.code like 'seed-%';

  insert into public.price_check (variant_id, source, last_checked_on)
  select distinct variant_id, source, current_date from public.price_point
  on conflict do nothing;

  insert into public.price_run (source, data_date)
  select 'tcgcsv', current_date - d from generate_series(0, 30) d
  on conflict do nothing;

  insert into public.fx_rate (rate_date, usd_vnd, source)
  select current_date - d, 26000 + (d % 5) * 10, 'seed' from generate_series(0, 60) d
  on conflict do nothing;
`;

await withClient(localAdminUrl(process.env), async (client) => {
  const existing = await client.query("select 1 from public.card_set where code like 'seed-%' limit 1");
  if (existing.rows.length > 0) {
    console.log("The test data is already there; nothing added.");
    return;
  }
  // Made-up price runs and rates must never mix with real ones.
  const real = await client.query("select 1 from public.card_set limit 1");
  if (real.rows.length > 0) {
    throw new Error("This database already has a catalog. Empty it first (npm run db:reset).");
  }
  // One query string is one transaction: the data is added whole or not at all.
  await client.query(SEED_SQL);
  await client.query("analyze");
  console.log(`Added ${SETS} test sets with ${SETS * CARDS_PER_SET} cards, prices and USD/VND rates.`);
});
