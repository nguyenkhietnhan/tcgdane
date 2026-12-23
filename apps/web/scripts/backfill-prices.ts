// One-time price history backfill (SCRUM-129). Run: npm run backfill:prices -- [--to=YYYY-MM-DD]
// Exit status: 0 done, 1 something failed, 2 wrong arguments or a setting missing.

import { fileURLToPath } from "node:url";
import { jobSecrets, openJobDatabase } from "../src/lib/jobs-db.ts";
import { createTcgcsvArchive } from "../src/lib/prices/archive.ts";
import { createBackfillStore, daysBetween, FIRST_DAY, runBackfill } from "../src/lib/prices/backfill.ts";
import { EXIT_DONE, EXIT_FAILED, EXIT_USAGE, missingSettings, redact } from "../src/lib/prices/cli.ts";

const CACHE = fileURLToPath(new URL("../../../.cache/tcgcsv-archive/", import.meta.url));

const url = process.env.JOB_DATABASE_URL ?? "";
const secrets = url ? jobSecrets(url) : [];

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const to = args.length === 0 ? new Date().toISOString().slice(0, 10) : /^--to=(\d{4}-\d{2}-\d{2})$/.exec(args[0])?.[1];
  if (args.length > 1 || !to || Number.isNaN(Date.parse(to))) {
    console.error("Usage: npm run backfill:prices -- [--to=YYYY-MM-DD]");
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
    summary = await runBackfill({
      dates: daysBetween(FIRST_DAY, to),
      archive: createTcgcsvArchive(CACHE),
      store: createBackfillStore(database.query),
      log: (line) => console.log(line),
    });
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
