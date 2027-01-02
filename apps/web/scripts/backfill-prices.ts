// One-time price history backfill (SCRUM-129). Run: npm run backfill:prices -- [--to=YYYY-MM-DD]
// After a variant's TCGplayer product ID is corrected (SCRUM-148):
//   npm run backfill:prices -- --variant=<variant id>
// Exit status: 0 done, 1 something failed, 2 wrong arguments or a setting missing.

import { fileURLToPath } from "node:url";
import { jobSecrets, openJobDatabase } from "../src/lib/jobs-db.ts";
import { createTcgcsvArchive } from "../src/lib/prices/archive.ts";
import { createBackfillStore, daysBetween, FIRST_DAY, rebuildVariant, runBackfill } from "../src/lib/prices/backfill.ts";
import {
  BACKFILL_USAGE,
  EXIT_DONE,
  EXIT_FAILED,
  EXIT_USAGE,
  missingSettings,
  parseBackfillArgs,
  redact,
} from "../src/lib/prices/cli.ts";

const CACHE = fileURLToPath(new URL("../../../.cache/tcgcsv-archive/", import.meta.url));

const url = process.env.JOB_DATABASE_URL ?? "";
const secrets = url ? jobSecrets(url) : [];

async function main(): Promise<number> {
  const args = parseBackfillArgs(process.argv.slice(2), new Date().toISOString().slice(0, 10));
  if (!args) {
    console.error(BACKFILL_USAGE);
    return EXIT_USAGE;
  }
  const missing = missingSettings(process.env);
  if (missing.length > 0) {
    console.error(`Missing settings: ${missing.join(", ")}`);
    return EXIT_USAGE;
  }

  const database = openJobDatabase(url);
  let summary;
  try {
    const run = {
      dates: daysBetween(FIRST_DAY, args.to),
      archive: createTcgcsvArchive(CACHE),
      store: createBackfillStore(database.query),
      log: (line: string) => console.log(line),
    };
    if (args.variantId !== null) {
      const rebuilt = await rebuildVariant({ ...run, variantId: args.variantId });
      console.log(
        `Days read: ${rebuilt.processed} (downloaded ${rebuilt.downloaded}), without an archive: ${rebuilt.missing}`,
      );
      console.log(
        rebuilt.pricedDays === 0
          ? `Variant ${args.variantId}: no price found on any day; its history from the source was removed`
          : `Variant ${args.variantId}: ${rebuilt.points} price points from ${rebuilt.pricedDays} priced days`,
      );
      return EXIT_DONE;
    }
    summary = await runBackfill(run);
  } finally {
    await database.close();
  }

  console.log(
    `Days processed: ${summary.processed} (downloaded ${summary.downloaded}), without an archive: ${summary.missing}, price points added: ${summary.added}`,
  );
  if (summary.failures.length === 0) return EXIT_DONE;
  console.error(`Failed (${summary.failures.length})${summary.stopped ? ", stopped early" : ""}:`);
  for (const { date, reason } of summary.failures) console.error(redact(`  ${date}: ${reason}`, secrets));
  return EXIT_FAILED;
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (error) => {
    console.error(redact(error instanceof Error ? error.message : String(error), secrets));
    process.exitCode = EXIT_FAILED;
  },
);
