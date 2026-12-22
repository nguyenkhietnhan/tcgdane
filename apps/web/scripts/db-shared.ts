// Shared by db-migrate.ts and db-test.ts (SCRUM-123).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import type { SqlFile } from "../src/lib/db-migrate/index.ts";

export const DB_DIR = path.join(import.meta.dirname, "..", "..", "..", "db");

export function sqlFiles(folder: string): SqlFile[] {
  const dir = path.join(DB_DIR, folder);
  return readdirSync(dir)
    .filter((name) => name.endsWith(".sql"))
    .sort()
    .map((name) => ({ name, sql: readFileSync(path.join(dir, name), "utf8") }));
}

/** Runs the callback on one connection and always closes it. */
export async function withClient<T>(url: string, run: (client: pg.Client) => Promise<T>): Promise<T> {
  const client = new pg.Client({ connectionString: url });
  try {
    await client.connect();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Cannot reach the database. Is it running (npm run db:up)? ${reason}`);
  }
  try {
    return await run(client);
  } finally {
    await client.end();
  }
}
