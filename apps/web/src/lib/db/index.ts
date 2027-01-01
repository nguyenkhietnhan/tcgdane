// The app's own PostgreSQL (SCRUM-124). Server only.

import { connection } from "next/server";
import pg from "pg";
import { connectWithRetry } from "./connect";

export type Query = <R extends object>(text: string, values?: unknown[]) => Promise<R[]>;

// bigint and numeric as numbers, date as "YYYY-MM-DD": the shapes the pages were written for.
// Ids and prices stay far below the largest safe whole number.
const PARSERS: Record<number, (value: string) => unknown> = {
  20: Number,
  1082: (value) => value,
  1700: Number,
};

const types = {
  getTypeParser: (oid: number, format?: "text" | "binary") =>
    PARSERS[oid] ?? pg.types.getTypeParser(oid, format),
} as pg.CustomTypesConfig;

// Kept on globalThis so that reloading in development does not open a new pool each time.
const shared = globalThis as { tcgdanePool?: pg.Pool };

function pool(): pg.Pool {
  if (shared.tcgdanePool) return shared.tcgdanePool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  const created = new pg.Pool({ connectionString, types, connectionTimeoutMillis: 5000 });
  // A dropped idle connection is replaced on the next read; without a listener it ends the process.
  created.on("error", () => {});
  shared.tcgdanePool = created;
  return created;
}

/** Runs the statements on one connection, inside one transaction that `begin` opens and sets up. */
async function transaction<T>(
  begin: [text: string, values?: unknown[]][],
  run: (query: Query) => Promise<T>,
): Promise<T> {
  const client = await connectWithRetry(() => pool().connect());
  let broken = false;
  // A connection dropped during a statement also emits "error"; unheard, that ends the process.
  const dropped = () => {
    broken = true;
  };
  client.on("error", dropped);
  try {
    for (const [text, values] of begin) await client.query(text, values);
    const result = await run(async <R extends object>(text: string, values?: unknown[]) => {
      return (await client.query(text, values)).rows as R[];
    });
    await client.query("commit");
    return result;
  } catch (error) {
    // A connection that cannot roll back is thrown away; the first error is the one to report.
    await client.query("rollback").catch(() => {
      broken = true;
    });
    throw error;
  } finally {
    client.off("error", dropped);
    client.release(broken);
  }
}

/**
 * Runs the reads in one read-only transaction as the role `anon`, so row-level security decides
 * what is seen. It waits for a request first: nothing is read while the app is being built.
 */
export async function readAsVisitor<T>(read: (query: Query) => Promise<T>): Promise<T> {
  await connection();
  // A slow query must not hold a pool connection for long.
  return transaction([["begin read only"], ["set local role anon"], ["set local statement_timeout = '3s'"]], read);
}

/**
 * Runs the statements in one transaction as the signed-in collector, so row-level security limits
 * them to that collector's rows. `userId` must come from the server-checked session, never from
 * the browser. Run the statements one after another: they share one connection.
 */
export async function withUser<T>(userId: string, run: (query: Query) => Promise<T>): Promise<T> {
  // Without an id the policies would match nothing, which would look like an empty collection.
  if (!userId) throw new Error("withUser needs a user id");
  return transaction(
    [
      ["begin"],
      ["set local role authenticated"],
      // "true": the setting ends with the transaction, so the next user of the connection has none.
      ["select set_config('app.user_id', $1, true)", [userId]],
      ["set local statement_timeout = '10s'"],
    ],
    run,
  );
}
