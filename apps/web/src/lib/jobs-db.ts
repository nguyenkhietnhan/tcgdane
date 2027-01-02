// The data jobs' connection to the app's own PostgreSQL (SCRUM-128).

import pg from "pg";

export type Query = <R extends object>(text: string, values?: unknown[]) => Promise<R[]>;

const THIS_COMPUTER = ["localhost", "127.0.0.1", "[::1]"];

/**
 * A server on another computer must be reached encrypted and verified. The one exception is the
 * host named in JOB_DATABASE_PLAIN_HOST: a database on the web host's private network, which offers
 * no TLS (SCRUM-146). The name must match exactly.
 */
function checkAddress(url: string, plainHost = process.env.JOB_DATABASE_PLAIN_HOST): void {
  let address: URL;
  try {
    address = new URL(url);
  } catch {
    throw new Error("JOB_DATABASE_URL is not a database address");
  }
  // The database library lets these replace the host that is checked here.
  if (address.searchParams.has("host") || address.searchParams.has("hostaddr")) {
    throw new Error("JOB_DATABASE_URL must name the server before the database, not as a parameter");
  }
  // It takes the last sslmode, so there may be only one.
  const modes = address.searchParams.getAll("sslmode");
  const trusted = THIS_COMPUTER.includes(address.hostname) || (!!plainHost && address.hostname === plainHost);
  if (!trusted && !(modes.length === 1 && modes[0] === "verify-full")) {
    throw new Error("JOB_DATABASE_URL needs sslmode=verify-full for a server on another computer");
  }
}

/**
 * The job log is public and connection errors name the host and the login, so those are reduced to
 * their code. An error about the statement itself is kept: it names tables and rules only.
 */
export function safeError(error: unknown): Error {
  const { code, severity, message } = (error ?? {}) as { code?: unknown; severity?: unknown; message?: unknown };
  // Server classes about connecting: 08 connection, 28 login, 3D database, 53 resources, 57 shutdown.
  // FATAL and PANIC end the connection; their text (a pooler's too) may name the host or login.
  if (severity === "ERROR" && typeof code === "string" && !/^(08|28|3D|53|57P)/.test(code)) {
    return new Error(String(message));
  }
  return new Error(`database connection failed (${typeof code === "string" ? code : "no code"})`);
}

/**
 * One connection as `service_role`, which row-level security does not limit: for server jobs only.
 * A pool, so that a dropped connection is replaced during a long run.
 */
export function openJobDatabase(url: string): { query: Query; close: () => Promise<void> } {
  checkAddress(url);
  const pool = new pg.Pool({
    connectionString: url,
    options: "-c role=service_role",
    max: 1,
    connectionTimeoutMillis: 5000,
    // A silently dropped connection must not keep a job waiting for ever.
    keepAlive: true,
    query_timeout: 120_000,
  });
  // Without a listener a dropped idle connection ends the process.
  pool.on("error", () => {});
  return {
    query: async <R extends object>(text: string, values?: unknown[]) => {
      try {
        return (await pool.query(text, values)).rows as R[];
      } catch (error) {
        throw safeError(error);
      }
    },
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
