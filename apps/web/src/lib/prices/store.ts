// The price job's database reads and writes (contracts/database-function.md).

import type { Query } from "../jobs-db.ts";
import type { VariantPrice, VariantToPrice } from "./match.ts";

export type WriteResult = { added: number; changed: number; unchanged: number; stale: number };

/** What the run needs from the database. A fake can stand in for it in tests. */
export type PriceStore = {
  /** Every English, ungraded card variant. */
  listVariants(): Promise<VariantToPrice[]>;
  /** One transaction. */
  writePrices(source: string, date: string, prices: VariantPrice[]): Promise<WriteResult>;
  /** Records a data date on which the whole run had no failure (SCRUM-86). */
  recordRun(source: string, date: string): Promise<void>;
};

const PAGE_SIZE = 1000;

type VariantRecord = { id: number; finish: string; tcgplayer_product_id: number | null };

function isWriteResult(value: unknown): value is WriteResult {
  const result = value as Partial<WriteResult> | null;
  return (["added", "changed", "unchanged", "stale"] as const).every(
    (key) => typeof result?.[key] === "number",
  );
}

/** `query` runs as `service_role`, which alone may write prices. */
export function createPgStore(query: Query): PriceStore {
  return {
    async listVariants() {
      const variants: VariantToPrice[] = [];
      let lastId = 0;
      // Pages by ID, so one answer never holds the whole catalog.
      for (;;) {
        // bigint arrives as text, so both ids are read as integers; they stay far below that limit.
        const rows = await query<VariantRecord>(
          `select v.id::int as id, v.finish, v.tcgplayer_product_id::int as tcgplayer_product_id
             from public.variant v
             join public.product p on p.id = v.product_id
            where v.language = 'en' and v.grade_company is null and p.type = 'card' and v.id > $1
            order by v.id
            limit ${PAGE_SIZE}`,
          [lastId],
        );
        if (rows.length === 0) return variants;
        for (const row of rows) {
          variants.push({ id: row.id, finish: row.finish, tcgplayerProductId: row.tcgplayer_product_id });
        }
        lastId = rows[rows.length - 1].id;
      }
    },

    async writePrices(source, date, prices) {
      const [row] = await query<{ result: unknown }>(
        "select public.ingest_prices($1, $2, $3::jsonb) as result",
        [source, date, JSON.stringify(prices.map(({ variantId, priceUsd }) => ({ variant_id: variantId, price: priceUsd })))],
      );
      if (!isWriteResult(row?.result)) throw new Error("ingest_prices returned an unexpected value");
      return row.result;
    },

    async recordRun(source, date) {
      await query("select public.record_price_run($1, $2)", [source, date]);
    },
  };
}
