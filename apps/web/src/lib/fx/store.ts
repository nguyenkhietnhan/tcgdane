// The rate job's database reads and writes.

import { createClient } from "@supabase/supabase-js";

export type FxRate = { date: string; usdVnd: number; source: string };

/** What the run needs from the database. A fake can stand in for it in tests. */
export type FxStore = {
  /** Every date that already has a rate. */
  listDates(): Promise<string[]>;
  /** Adds new dates. A date that already has a rate is left as it is. */
  insertRates(rates: FxRate[]): Promise<void>;
};

const PAGE_SIZE = 1000;

/** `url` and `serviceRoleKey` are server-only; the key skips all access rules. */
export function createSupabaseFxStore(
  url: string,
  serviceRoleKey: string,
  fetchFn?: typeof fetch,
): FxStore {
  const client = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(fetchFn ? { global: { fetch: fetchFn } } : {}),
  });

  return {
    async listDates() {
      const dates: string[] = [];
      let last = "0001-01-01";
      // Pages by date until an empty one, so a lower row limit on the server loses nothing.
      for (;;) {
        const { data, error } = await client
          .from("fx_rate")
          .select("rate_date")
          .gt("rate_date", last)
          .order("rate_date")
          .limit(PAGE_SIZE);
        if (error) throw new Error(error.message);
        const rows = data as { rate_date: string }[];
        if (rows.length === 0) return dates;
        for (const row of rows) dates.push(row.rate_date);
        last = rows[rows.length - 1].rate_date;
      }
    },

    async insertRates(rates) {
      const { error } = await client.from("fx_rate").upsert(
        rates.map(({ date, usdVnd, source }) => ({ rate_date: date, usd_vnd: usdVnd, source })),
        { onConflict: "rate_date", ignoreDuplicates: true },
      );
      if (error) throw new Error(error.message);
    },
  };
}
