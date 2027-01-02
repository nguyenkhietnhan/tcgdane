// Opening a connection, with one more try (SCRUM-172): just after a deploy the first attempt timed
// out. Nothing has run on a connection that never opened, so trying again repeats no statement.

/** Failures of the connection itself. A full pool has its own message and is not tried again. */
const CONNECT_CODES = new Set(["ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EAI_AGAIN", "57P03"]);
const CONNECT_TIMEOUT = "Connection terminated due to connection timeout";

function isConnectFailure(error: unknown): boolean {
  const { code, message } = (error ?? {}) as { code?: unknown; message?: unknown };
  return message === CONNECT_TIMEOUT || (typeof code === "string" && CONNECT_CODES.has(code));
}

export async function connectWithRetry<C>(connect: () => Promise<C>): Promise<C> {
  try {
    return await connect();
  } catch (error) {
    if (!isConnectFailure(error)) throw error;
    return connect();
  }
}
