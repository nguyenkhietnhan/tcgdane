// Daily price job (SCRUM-25). Run: npm run ingest:prices
// Exit status: 0 done, 1 something failed, 2 arguments given or a setting missing.

import { jobSecrets, openJobDatabase } from "../src/lib/jobs-db.ts";
import {
  EXIT_FAILED,
  EXIT_USAGE,
  exitCodeFor,
  missingSettings,
  redact,
  summaryLines,
} from "../src/lib/prices/cli.ts";
import { runIngest } from "../src/lib/prices/ingest.ts";
import { createPgStore } from "../src/lib/prices/store.ts";
import { createTcgcsvSource } from "../src/lib/prices/tcgcsv.ts";

const url = process.env.JOB_DATABASE_URL ?? "";
const secrets = url ? jobSecrets(url) : [];

async function main(): Promise<number> {
  if (process.argv.length > 2) {
    console.error("Usage: npm run ingest:prices");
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
    summary = await runIngest({ source: createTcgcsvSource(), store: createPgStore(database.query) });
  } finally {
    await database.close();
  }
  const { out, err } = summaryLines(summary, secrets);
  for (const line of out) console.log(line);
  for (const line of err) console.error(line);
  return exitCodeFor(summary);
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
