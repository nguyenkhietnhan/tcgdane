// Search speed check (SCRUM-22). Run: npm run time:search
// Sends each fixed query 20 times to the database function the search route uses, as a visitor
// (anon key), and prints the catalog size, p50 and p95. Exit status: 0 p95 under 500 ms,
// 1 p95 too high or a call failed, 2 missing environment. Say in the PR which database it ran on.

import { createClient } from "@supabase/supabase-js";
import { percentile } from "../src/lib/search/timing.ts";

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

function usage(): number {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in apps/web/.env.local.");
  return 2;
}

async function main(): Promise<number> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return usage();

  const client = createClient(url, key, { auth: { persistSession: false } });

  const { count, error: countError } = await client
    .from("product")
    .select("id", { count: "exact", head: true })
    .eq("type", "card");
  if (countError) {
    console.error(`Could not count cards: ${countError.message}`);
    return 1;
  }
  console.log(`Catalog: ${count ?? 0} cards on ${new URL(url).host}`);

  const samples: number[] = [];
  for (const q of QUERIES) {
    for (let run = 0; run < RUNS; run++) {
      const start = performance.now();
      const { error } = await client.rpc("search_cards", { q, max_results: 20 });
      samples.push(performance.now() - start);
      if (error) {
        console.error(`Query "${q}" failed: ${error.message}`);
        return 1;
      }
    }
  }

  const p50 = percentile(samples, 50);
  const p95 = percentile(samples, 95);
  console.log(`${QUERIES.length} queries x ${RUNS} runs = ${samples.length} calls`);
  console.log(`p50 ${p50.toFixed(0)} ms, p95 ${p95.toFixed(0)} ms (limit ${LIMIT_MS} ms)`);
  return p95 < LIMIT_MS ? 0 : 1;
}

process.exit(await main());
