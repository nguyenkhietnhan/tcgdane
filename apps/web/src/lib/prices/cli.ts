// Command-line rules for the price job (contracts/cli.md).

import type { Summary } from "./ingest.ts";

export const EXIT_DONE = 0;
export const EXIT_FAILED = 1;
export const EXIT_USAGE = 2;

export const REQUIRED_SETTINGS = ["JOB_DATABASE_URL"] as const;

export function missingSettings(env: Record<string, string | undefined>): string[] {
  return REQUIRED_SETTINGS.filter((name) => !env[name]);
}

export function exitCodeFor(summary: Summary): number {
  return summary.failures.length > 0 ? EXIT_FAILED : EXIT_DONE;
}

/** The log is public, so no setting value may show up in an error message. */
export function redact(text: string, secrets: string[]): string {
  return secrets.reduce((result, secret) => (secret ? result.split(secret).join("***") : result), text);
}

export function summaryLines(summary: Summary, secrets: string[] = []) {
  const { skipped } = summary;
  const notLoaded =
    summary.groupsNotLoaded > 0
      ? ` (includes variants of ${summary.groupsNotLoaded} groups not loaded)`
      : "";
  const out = [
    `Source: ${summary.source}, data date: ${summary.dataDate ?? "unknown"}`,
    `Variants priced: ${summary.priced} (added ${summary.added}, changed ${summary.changed}, unchanged ${summary.unchanged})`,
    `Skipped: no product ID ${skipped.noProductId}, product not at source ${skipped.notAtSource}${notLoaded}, no matching finish ${skipped.noMatchingFinish}, no market price ${skipped.noMarketPrice}, older data ${skipped.olderData}`,
  ];
  const err =
    summary.failures.length === 0
      ? []
      : [
          `Failed (${summary.failures.length}):`,
          ...summary.failures.map(({ what, reason }) => redact(`  ${what}: ${reason}`, secrets)),
        ];
  return { out, err };
}

export const BACKFILL_USAGE = "Usage: npm run backfill:prices -- [--to=YYYY-MM-DD | --variant=<variant id>]";

/** The last day to read and the variant to rebuild, if one is named; null for wrong arguments. */
export function parseBackfillArgs(args: string[], today: string): { to: string; variantId: number | null } | null {
  if (args.length === 0) return { to: today, variantId: null };
  if (args.length > 1) return null;
  const to = /^--to=(\d{4}-\d{2}-\d{2})$/.exec(args[0])?.[1];
  if (to) return Number.isNaN(Date.parse(to)) ? null : { to, variantId: null };
  const variantId = /^--variant=([1-9]\d{0,14})$/.exec(args[0])?.[1];
  return variantId ? { to: today, variantId: Number(variantId) } : null;
}
