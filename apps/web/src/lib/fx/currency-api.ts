// Rates from @fawazahmed0/currency-api (CC0, no key): one dated file per day, on a CDN with a
// mirror. Server-side only.

import { createPacedGet, NotFoundError, SourceError, type PacedOptions } from "../http/paced-fetch.ts";
import type { FxSource } from "./source.ts";

export const FX_USER_AGENT = "tcgdane-fx-sync/0.1 (daily exchange rate job)";

/** `date` is YYYY-MM-DD or "latest". */
export const FX_URLS: ((date: string) => string)[] = [
  (date) => `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${date}/v1/currencies/usd.min.json`,
  (date) => `https://${date}.currency-api.pages.dev/v1/currencies/usd.min.json`,
];

/** A rate outside this range (VND per USD, bounds included) is a fault at the source (SCRUM-84). */
export const MIN_USD_VND = 20_000;
export const MAX_USD_VND = 35_000;

type RawFile = { date?: unknown; usd?: { vnd?: unknown } };

export function createCurrencyApiSource(options: PacedOptions = {}): FxSource {
  const get = createPacedGet("https:/", { "User-Agent": FX_USER_AGENT }, { retries: 2, ...options });

  /**
   * The first host with a usable file, as `read` judges it. Null only when every host says the
   * file does not exist.
   */
  async function file<T>(date: string, read: (body: RawFile) => T): Promise<T | null> {
    let failure: unknown;
    for (const url of FX_URLS) {
      try {
        const path = url(date).slice("https://".length);
        return read(await get(path, async (response) => (await response.json()) as RawFile));
      } catch (error) {
        if (!(error instanceof NotFoundError)) failure = error;
      }
    }
    if (failure) throw failure;
    return null;
  }

  return {
    name: "currency-api",

    async latestDate() {
      const latest = await file("latest", ({ date }) => {
        if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          throw new SourceError("latest: no date");
        }
        return date;
      });
      if (latest === null) throw new SourceError("latest: not found");
      return latest;
    },

    async rateOn(date) {
      return file(date, (body) => {
        const rate = body?.usd?.vnd;
        if (body?.date !== date || typeof rate !== "number") {
          throw new SourceError(`${date}: unexpected answer`);
        }
        // Written as "not inside", so that NaN is refused too.
        if (!(rate >= MIN_USD_VND && rate <= MAX_USD_VND)) {
          throw new SourceError(`${date}: rate ${rate} outside ${MIN_USD_VND}-${MAX_USD_VND}`);
        }
        return rate;
      });
    },
  };
}
