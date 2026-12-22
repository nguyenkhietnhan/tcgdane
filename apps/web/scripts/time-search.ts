// Search speed check (SCRUM-22). Run: npm run time:search
// Sends each fixed query 20 times to the database function the search route uses, as a visitor
// (role anon), and prints the catalog size, p50 and p95. Exit status: 0 p95 under 500 ms,
// 1 p95 too high or a call failed. It reads DATABASE_URL, else the local database. Say in the PR
// which database and data it ran on.

import { localAdminUrl } from "../src/lib/db-migrate/index.ts";
import { percentile } from "../src/lib/search/timing.ts";
import { withClient } from "./db-shared.ts";

const LIMIT_MS = 500;
const RUNS = 20;

// 50 or more queries: names, parts of names, name plus number, set names, accents, no match.
const QUERIES = [
  "pikachu", "charizard", "mewtwo", "eevee", "bulbasaur", "squirtle", "gengar", "snorlax", "lucario", "rayquaza",
  "pika", "char", "mew", "eev", "gyara", "dragon", "trainer", "energy", "ex", "vmax",
  "pikachu 025", "charizard 004", "mewtwo 150", "eevee 101", "gengar 094", "pikachu v", "charizard ex", "umbreon vmax",
  "base set", "jungle", "fossil", "scarlet", "paldea", "sword", "crown zenith", "evolutions", "obsidian", "151",
  "pokemon", "pokémon", "PIKACHU", "Charizard", "mEwTwO", "e", "pi", "zz", "zzzzqx", "100%",
  "_", "a b c", "professor", "iono", "boss orders", "arcanine", "magikarp", "gyarados",
];

/** The app's login on the local database; its password is the public default in db/local. */
function localAppUrl(): string {
  const url = new URL(localAdminUrl(process.env));
  url.username = "tcgdane_app";
  url.password = "tcgdane";
  return url.toString();
}

async function main(): Promise<number> {
  const url = process.env.DATABASE_URL || localAppUrl();
  return withClient(url, async (client) => {
    await client.query("set role anon");
    const count = await client.query("select count(*) as cards from public.product where type = 'card'");
    console.log(`Catalog: ${count.rows[0].cards} cards on ${new URL(url).host}`);

    const samples: number[] = [];
    for (const q of QUERIES) {
      for (let run = 0; run < RUNS; run++) {
        const start = performance.now();
        try {
          await client.query("select * from public.search_cards(q => $1, max_results => 20)", [q]);
        } catch (error) {
          console.error(`Query "${q}" failed: ${error instanceof Error ? error.message : String(error)}`);
          return 1;
        }
        samples.push(performance.now() - start);
      }
    }

    const p50 = percentile(samples, 50);
    const p95 = percentile(samples, 95);
    console.log(`${QUERIES.length} queries x ${RUNS} runs = ${samples.length} calls`);
    console.log(`p50 ${p50.toFixed(0)} ms, p95 ${p95.toFixed(0)} ms (limit ${LIMIT_MS} ms)`);
    return p95 < LIMIT_MS ? 0 : 1;
  });
}

process.exit(await main());
