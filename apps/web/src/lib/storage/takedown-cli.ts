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
 * A database on another computer with pictures in the local folder is almost certainly a mistake:
 * the database would say "removed" while the public file stayed.
 */
export function isWrongStorage(host: string, mode: string): boolean {
  return mode === "local" && !["localhost", "127.0.0.1", "[::1]"].includes(host);
}
