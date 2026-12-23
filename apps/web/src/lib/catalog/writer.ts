// Writes catalog rows through the two database functions (contracts/database-function.md).

import type { Query } from "../jobs-db.ts";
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

/** `query` runs as `service_role`, which alone may call the two functions. */
export function createPgWriter(query: Query): CatalogWriter {
  async function call(name: string, sql: string, values: unknown[]): Promise<Outcome> {
    const [row] = await query<{ result: unknown }>(sql, values);
    if (!isOutcome(row?.result)) throw new Error(`${name} returned an unexpected value`);
    return row.result;
  }

  return {
    writeSet: (row) =>
      call("import_catalog_set", "select public.import_catalog_set($1, $2, $3, $4) as result", [
        row.code,
        row.name,
        row.releaseDate,
        row.era,
      ]),
    writeCard: (row) =>
      call("import_catalog_card", "select public.import_catalog_card($1::jsonb) as result", [
        JSON.stringify({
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
        }),
      ]),
  };
}
