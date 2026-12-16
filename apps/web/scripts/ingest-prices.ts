// Daily price job (SCRUM-25). Run: npm run ingest:prices
// Exit status: 0 done, 1 something failed, 2 arguments given or a setting missing.

import {
  EXIT_FAILED,
  EXIT_USAGE,
  exitCodeFor,
  missingSettings,
  redact,
  summaryLines,
} from "../src/lib/prices/cli.ts";
import { runIngest } from "../src/lib/prices/ingest.ts";
import { createSupabaseStore } from "../src/lib/prices/store.ts";
import { createTcgcsvSource } from "../src/lib/prices/tcgcsv.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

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

  const summary = await runIngest({
    source: createTcgcsvSource(),
    store: createSupabaseStore(url, key),
  });
  const { out, err } = summaryLines(summary, [url, key]);
  for (const line of out) console.log(line);
  for (const line of err) console.error(line);
  return exitCodeFor(summary);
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
