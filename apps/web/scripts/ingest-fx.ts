// Daily exchange rate job (SCRUM-27). Run: npm run ingest:fx
// Exit status: 0 done, 1 something failed, 2 arguments given or a setting missing.

import { fxRunFailed } from "../src/lib/fx/cli.ts";
import { createCurrencyApiSource } from "../src/lib/fx/currency-api.ts";
import { runFxIngest } from "../src/lib/fx/ingest.ts";
import { createPgFxStore } from "../src/lib/fx/store.ts";
import { jobSecrets, openJobDatabase } from "../src/lib/jobs-db.ts";
import {
  EXIT_DONE,
  EXIT_FAILED,
  EXIT_USAGE,
  missingSettings,
  redact,
} from "../src/lib/prices/cli.ts";

const url = process.env.JOB_DATABASE_URL ?? "";
const secrets = url ? jobSecrets(url) : [];

async function main(): Promise<number> {
  if (process.argv.length > 2) {
    console.error("Usage: npm run ingest:fx");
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
    summary = await runFxIngest({ source: createCurrencyApiSource(), store: createPgFxStore(database.query) });
  } finally {
    await database.close();
  }
  console.log(
    `Latest rate date: ${summary.latestDate}. Added ${summary.added}, stored ${summary.stored}, days not at source ${summary.skipped}`,
  );
  for (const { what, reason } of summary.failures) {
    console.error(redact(`Failed ${what}: ${reason}`, secrets));
  }
  return fxRunFailed(summary) ? EXIT_FAILED : EXIT_DONE;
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
