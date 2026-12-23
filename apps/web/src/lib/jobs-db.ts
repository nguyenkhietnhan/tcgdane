// The data jobs' connection to the app's own PostgreSQL (SCRUM-128).

import pg from "pg";

export type Query = <R extends object>(text: string, values?: unknown[]) => Promise<R[]>;

/**
 * One connection as `service_role`, which row-level security does not limit: for server jobs only.
 * A pool, so that a dropped connection is replaced during a long run.
 */
export function openJobDatabase(url: string): { query: Query; close: () => Promise<void> } {
  const pool = new pg.Pool({
    connectionString: url,
    options: "-c role=service_role",
    max: 1,
    connectionTimeoutMillis: 5000,
  });
  // Without a listener a dropped idle connection ends the process.
  pool.on("error", () => {});
  return {
    query: async <R extends object>(text: string, values?: unknown[]) =>
      (await pool.query(text, values)).rows as R[],
    close: () => pool.end(),
  };
}

/** The setting and the password in it, so that neither shows up in a job's log. */
export function jobSecrets(url: string): string[] {
  try {
    return [url, decodeURIComponent(new URL(url).password)];
  } catch {
    return [url];
  }
}
