// The arguments and the safety check of `npm run image:takedown` (SCRUM-163).

import type { Target } from "./takedown.ts";

export const USAGE = "Usage: npm run image:takedown -- (--card <card id> | --set-logo <set code>) [--restore]";

/** Exactly one target, or null. */
export function parseArgs(args: string[]): { target: Target; restore: boolean } | null {
  const rest = args.filter((arg) => arg !== "--restore");
  if (args.length - rest.length > 1 || rest.length !== 2) return null;
  const [option, value] = rest;
  const restore = args.length > rest.length;
  if (option === "--card" && /^[1-9]\d{0,14}$/.test(value)) return { target: { kind: "card", id: Number(value) }, restore };
  if (option === "--set-logo" && value && !value.startsWith("-")) return { target: { kind: "set-logo", code: value }, restore };
  return null;
}

/** The database server's name, for the log: never the login or the password. */
export function databaseHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "unknown";
  }
}

/**
 * The database and the pictures must be on the same side. A remote database with the local folder
 * would leave the public file; this computer's database with R2 would delete a public file and
 * record it only here.
 */
export function isWrongStorage(host: string, mode: string): boolean {
  const here = ["localhost", "127.0.0.1", "[::1]"].includes(host);
  return here !== (mode === "local");
}
