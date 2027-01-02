// The rate job's database reads and writes.

import type { Query } from "../jobs-db.ts";

export type FxRate = { date: string; usdVnd: number; source: string };

/** What the run needs from the database. A fake can stand in for it in tests. */
export type FxStore = {
  /** Every date that already has a rate. */
  listDates(): Promise<string[]>;
  /** Adds new dates. A date that already has a rate is left as it is. */
  insertRates(rates: FxRate[]): Promise<void>;
};

/** `query` runs as `service_role`, which alone may write rates. */
export function createPgFxStore(query: Query): FxStore {
  return {
    async listDates() {
      const rows = await query<{ rate_date: string }>(
        "select rate_date::text as rate_date from public.fx_rate order by rate_date",
      );
      return rows.map((row) => row.rate_date);
    },

    async insertRates(rates) {
      await query(
        `insert into public.fx_rate (rate_date, usd_vnd, source)
         select rate_date, usd_vnd, source
           from jsonb_to_recordset($1::jsonb) as r(rate_date date, usd_vnd numeric, source text)
         on conflict (rate_date) do nothing`,
        [JSON.stringify(rates.map(({ date, usdVnd, source }) => ({ rate_date: date, usd_vnd: usdVnd, source })))],
      );
    },
  };
}
