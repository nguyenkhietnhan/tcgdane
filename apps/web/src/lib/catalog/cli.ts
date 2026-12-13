// Command-line rules for the catalog import (contracts/cli.md).

import type { Summary } from "./import.ts";

/** The `--set <id>` arguments, or null when the arguments are not valid. */
export function parseSetIds(args: string[]): string[] | null {
  const ids: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] !== "--set" || !args[i + 1] || args[i + 1].startsWith("--")) return null;
    ids.push(args[++i]);
  }
  return ids;
}

export const EXIT_DONE = 0;
export const EXIT_FAILED = 1;
export const EXIT_USAGE = 2;

/** 0 when nothing failed, 1 when any set or card failed. */
export function exitCodeFor(summary: Summary): number {
  return summary.failures.length > 0 ? EXIT_FAILED : EXIT_DONE;
}
