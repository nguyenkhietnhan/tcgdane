// Polite HTTP for the data sources: a smallest gap between requests, a custom User-Agent and
// retries. Server-side only.

export type PacedOptions = {
  /** Smallest gap between two requests, in milliseconds. */
  minGapMs?: number;
  /** How many times a failed request is tried again. */
  retries?: number;
  /** Wait before the first retry; it doubles each time. */
  retryWaitMs?: number;
  /** Longest one attempt may take, body included. */
  timeoutMs?: number;
  fetchFn?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
};

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class SourceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SourceError";
  }
}

/** The source has no such item. */
export class NotFoundError extends SourceError {}

/** A getter for one source. `read` turns a good response into the value. */
export function createPacedGet(
  baseUrl: string,
  headers: Record<string, string>,
  options: PacedOptions = {},
) {
  const minGapMs = options.minGapMs ?? 100;
  const retries = options.retries ?? 3;
  const retryWaitMs = options.retryWaitMs ?? 500;
  const timeoutMs = options.timeoutMs ?? 30_000;
  const fetchFn = options.fetchFn ?? fetch;
  const sleep = options.sleep ?? defaultSleep;
  const now = options.now ?? Date.now;

  let lastRequestAt = -Infinity;

  async function pace() {
    const wait = lastRequestAt + minGapMs - now();
    if (wait > 0) await sleep(wait);
    lastRequestAt = now();
  }

  return async function get<T>(path: string, read: (response: Response) => Promise<T>): Promise<T> {
    let wait = retryWaitMs;
    for (let attempt = 0; ; attempt++) {
      await pace();
      let failure: string;
      try {
        const response = await fetchFn(`${baseUrl}/${path}`, {
          headers,
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (response.ok) return await read(response);
        // A missing item will not appear by asking again.
        if (response.status === 404) throw new NotFoundError(`${path}: not found`);
        failure = `${path}: HTTP ${response.status}`;
        if (response.status !== 429 && response.status < 500) throw new SourceError(failure);
      } catch (error) {
        if (error instanceof SourceError) throw error;
        failure = `${path}: ${error instanceof Error ? error.message : String(error)}`;
      }
      if (attempt >= retries) throw new SourceError(failure);
      await sleep(wait);
      wait *= 2;
    }
  };
}
