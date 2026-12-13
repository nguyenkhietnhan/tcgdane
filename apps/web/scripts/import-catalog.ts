// Pokémon catalog import (SCRUM-21). Run: npm run import:catalog -- [--set <id>]...
// Exit status: 0 done, 1 something failed, 2 bad arguments or missing environment.

import { EXIT_USAGE, exitCodeFor, parseSetIds } from "../src/lib/catalog/cli.ts";
import { runImport, type SetReport, type Summary } from "../src/lib/catalog/import.ts";
import { createTcgdexSource } from "../src/lib/catalog/tcgdex.ts";
import { createSupabaseWriter } from "../src/lib/catalog/writer.ts";

function line(report: SetReport): string {
  const { added, updated, unchanged } = report.cards;
  return `${report.code} ${report.name}: added ${added}, updated ${updated}, unchanged ${unchanged}, failed ${report.failed}`;
}

function print(summary: Summary) {
  console.log(
    `Sets: added ${summary.sets.added}, updated ${summary.sets.updated}, unchanged ${summary.sets.unchanged}, skipped ${summary.skippedSets.length} (Pocket)`,
  );
  console.log(
    `Cards: added ${summary.cards.added}, updated ${summary.cards.updated}, unchanged ${summary.cards.unchanged}`,
  );
  console.log(`Variants: ${summary.variants} checked`);
  console.log(
    `Without image: ${summary.withoutImage}, without rarity: ${summary.withoutRarity}, variants without TCGplayer product ID: ${summary.variantsWithoutProductId}`,
  );
  if (summary.failures.length > 0) {
    console.error(`Failed (${summary.failures.length}):`);
    for (const failure of summary.failures) console.error(`  ${failure.what}: ${failure.reason}`);
  }
}

async function main(): Promise<number> {
  const setIds = parseSetIds(process.argv.slice(2));
  if (!setIds) {
    console.error("Usage: npm run import:catalog -- [--set <id>]...");
    return EXIT_USAGE;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in apps/web/.env.local.");
    return EXIT_USAGE;
  }

  const summary = await runImport({
    source: createTcgdexSource(),
    writer: createSupabaseWriter(url, key),
    setIds,
    onSet: (report) => console.log(line(report)),
  });
  print(summary);
  return exitCodeFor(summary);
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  },
);
