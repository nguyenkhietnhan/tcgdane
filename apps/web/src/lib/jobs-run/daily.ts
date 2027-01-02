// The daily price and rate run inside the web server (SCRUM-146), for a host without cron. The same
// work as scripts/ingest-prices.ts and ingest-fx.ts. This is the only code in the app that opens the
// data jobs' connection, which row-level security does not limit; nothing from a request reaches it.

import * as Sentry from "@sentry/nextjs";
import { fxRunFailed } from "../fx/cli.ts";
import { createCurrencyApiSource } from "../fx/currency-api.ts";
import { runFxIngest } from "../fx/ingest.ts";
import { createPgFxStore } from "../fx/store.ts";
import { jobSecrets, openJobDatabase, type Query } from "../jobs-db.ts";
import { exitCodeFor, redact, summaryLines } from "../prices/cli.ts";
import { runIngest } from "../prices/ingest.ts";
import { createPgStore } from "../prices/store.ts";
import { createTcgcsvSource } from "../prices/tcgcsv.ts";
import { createRunner, type PartResult } from "./runner.ts";

const address = () => process.env.JOB_DATABASE_URL ?? "";
const secrets = () => (address() ? jobSecrets(address()) : []);

async function withDatabase<T>(work: (query: Query) => Promise<T>): Promise<T> {
  if (!address()) throw new Error("JOB_DATABASE_URL is not set");
  const database = openJobDatabase(address());
  try {
    return await work(database.query);
  } finally {
    await database.close();
  }
}

async function prices(): Promise<PartResult> {
  const summary = await withDatabase((query) =>
    runIngest({ source: createTcgcsvSource(), store: createPgStore(query) }),
  );
  const { out, err } = summaryLines(summary, secrets());
  for (const line of out) console.log(line);
  for (const line of err) console.error(line);
  const { priced, added, changed, failures } = summary;
  return { ok: exitCodeFor(summary) === 0, priced, added, changed, failures: failures.length };
}

async function fx(): Promise<PartResult> {
  const summary = await withDatabase((query) =>
    runFxIngest({ source: createCurrencyApiSource(), store: createPgFxStore(query) }),
  );
  for (const { what, reason } of summary.failures) console.error(redact(`Failed ${what}: ${reason}`, secrets()));
  const { added, stored, failures } = summary;
  console.log(`Latest rate date: ${summary.latestDate}. Added ${added}, stored ${stored}`);
  return { ok: !fxRunFailed(summary), added, stored, failures: failures.length };
}

function report(part: string, error: unknown) {
  if (error !== undefined) {
    console.error(redact(`Daily run, ${part}: ${error instanceof Error ? error.message : String(error)}`, secrets()));
  }
  // The part's name only: no message, so no setting can be sent.
  Sentry.captureMessage(`Daily run failed: ${part}`, "error");
}

// On globalThis so that a reloaded module in development keeps the same run.
const holder = globalThis as { dailyRunner?: ReturnType<typeof createRunner> };

export const dailyRunner = () => (holder.dailyRunner ??= createRunner({ prices, fx }, report));
