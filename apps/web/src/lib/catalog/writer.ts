// Writes catalog rows through the two database functions (contracts/database-function.md).

import { createClient } from "@supabase/supabase-js";
import type { CardRow, SetRow } from "./map.ts";

export type Outcome = "added" | "updated" | "unchanged";

/** What the run needs from the database. A fake can stand in for it in tests. */
export type CatalogWriter = {
  writeSet(row: SetRow): Promise<Outcome>;
  writeCard(row: CardRow): Promise<Outcome>;
};

function isOutcome(value: unknown): value is Outcome {
  return value === "added" || value === "updated" || value === "unchanged";
}

/** `url` and `serviceRoleKey` are server-only; the key skips all access rules. */
export function createSupabaseWriter(
  url: string,
  serviceRoleKey: string,
  fetchFn?: typeof fetch,
): CatalogWriter {
  const client = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(fetchFn && { global: { fetch: fetchFn } }),
  });

  async function call(name: string, args: Record<string, unknown>): Promise<Outcome> {
    const { data, error } = await client.rpc(name, args);
    if (error) throw new Error(error.message);
    if (!isOutcome(data)) throw new Error(`${name} returned an unexpected value`);
    return data;
  }

  return {
    writeSet: (row) =>
      call("import_catalog_set", {
        p_code: row.code,
        p_name: row.name,
        p_release_date: row.releaseDate,
      }),
    writeCard: (row) =>
      call("import_catalog_card", {
        p_card: {
          set_code: row.setCode,
          key: row.key,
          name: row.name,
          number: row.number,
          rarity: row.rarity,
          image_url: row.imageUrl,
          tcgdex_card_id: row.tcgdexCardId,
          variants: row.variants.map((variant) => ({
            finish: variant.finish,
            tcgplayer_product_id: variant.tcgplayerProductId,
            tcgplayer_id_from_price: variant.productIdFromPrice ?? false,
            rejected_tcgplayer_product_ids: variant.rejectedProductIds ?? [],
          })),
        },
      }),
  };
}
