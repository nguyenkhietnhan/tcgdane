// Daily exchange rate job (SCRUM-27). Run: npm run ingest:fx
// Exit status: 0 done, 1 something failed, 2 arguments given or a setting missing.

import { createCurrencyApiSource } from "../src/lib/fx/currency-api.ts";
import { runFxIngest } from "../src/lib/fx/ingest.ts";
import { createSupabaseFxStore } from "../src/lib/fx/store.ts";
import {
  EXIT_DONE,
  EXIT_FAILED,
  EXIT_USAGE,
  missingSettings,
  redact,
} from "../src/lib/prices/cli.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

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

  const summary = await runFxIngest({
    source: createCurrencyApiSource(),
    store: createSupabaseFxStore(url, key),
  });
  console.log(
    `Latest rate date: ${summary.latestDate}. Added ${summary.added}, stored ${summary.stored}, days not at source ${summary.skipped}`,
  );
  for (const { what, reason } of summary.failures) {
    console.error(redact(`Failed ${what}: ${reason}`, [url, key]));
  }
  return summary.failures.length > 0 || summary.stored === 0 ? EXIT_FAILED : EXIT_DONE;
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (error) => {
    console.error(redact(error instanceof Error ? error.message : String(error), [url, key]));
    process.exitCode = EXIT_FAILED;
  },
);
