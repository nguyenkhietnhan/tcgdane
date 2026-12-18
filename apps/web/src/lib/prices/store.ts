// The price job's database reads and writes (contracts/database-function.md).

import { createClient } from "@supabase/supabase-js";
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

/** `url` and `serviceRoleKey` are server-only; the key skips all access rules. */
export function createSupabaseStore(
  url: string,
  serviceRoleKey: string,
  fetchFn?: typeof fetch,
): PriceStore {
  const client = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(fetchFn ? { global: { fetch: fetchFn } } : {}),
  });

  return {
    async listVariants() {
      const variants: VariantToPrice[] = [];
      let lastId = 0;
      // Pages by ID until an empty one, so a lower row limit on the server loses nothing.
      for (;;) {
        const { data, error } = await client
          .from("variant")
          .select("id, finish, tcgplayer_product_id, product!inner(type)")
          .eq("language", "en")
          .is("grade_company", null)
          .eq("product.type", "card")
          .gt("id", lastId)
          .order("id")
          .limit(PAGE_SIZE);
        if (error) throw new Error(error.message);
        const rows = data as unknown as VariantRecord[];
        if (rows.length === 0) return variants;
        for (const row of rows) {
          variants.push({
            id: row.id,
            finish: row.finish,
            tcgplayerProductId: row.tcgplayer_product_id,
          });
        }
        lastId = rows[rows.length - 1].id;
      }
    },

    async writePrices(source, date, prices) {
      const { data, error } = await client.rpc("ingest_prices", {
        p_source: source,
        p_date: date,
        p_prices: prices.map(({ variantId, priceUsd }) => ({
          variant_id: variantId,
          price: priceUsd,
        })),
      });
      if (error) throw new Error(error.message);
      if (!isWriteResult(data)) throw new Error("ingest_prices returned an unexpected value");
      return data;
    },

    async recordRun(source, date) {
      const { error } = await client.rpc("record_price_run", { p_source: source, p_date: date });
      // PGRST202: the database does not have the function yet, so there is nothing to record into.
      if (error && error.code !== "PGRST202") throw new Error(error.message);
    },
  };
}
