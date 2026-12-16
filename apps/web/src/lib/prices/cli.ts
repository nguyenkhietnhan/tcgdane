// Command-line rules for the price job (contracts/cli.md).

import type { Summary } from "./ingest.ts";

export const EXIT_DONE = 0;
export const EXIT_FAILED = 1;
export const EXIT_USAGE = 2;

export const REQUIRED_SETTINGS = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"] as const;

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
