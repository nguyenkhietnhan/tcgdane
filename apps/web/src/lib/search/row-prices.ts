// Reads the prices of the cards in one search answer (P-05).

import type { SupabaseClient } from "@supabase/supabase-js";
import { newestCheck, type PriceCheckRow, type PricePointRow } from "@/lib/browse/history";
import { rowPrice } from "@/lib/search/price";
import type { RowPrice } from "@/lib/search/query";

type VariantRow = {
  id: number;
  product_id: number;
  finish: string;
  language: string;
  grade_company: string | null;
  price_check: PriceCheckRow[] | null;
};

type PointsRow = { id: number; price_point: PricePointRow[] | null };

/**
 * The row price of each card that has one, by card id. Only the two newest points of each
 * variant's chosen source are read: they hold the current price and the one a day earlier, so a
 * row limit on the server can never cut history that is needed. Throws when a read fails.
 */
export async function loadRowPrices(client: SupabaseClient, cardIds: number[]): Promise<Map<number, RowPrice>> {
  const variants = await client
    .from("variant")
    .select("id, product_id, finish, language, grade_company, price_check(source, last_checked_on)")
    .in("product_id", cardIds);
  if (variants.error) throw variants.error;
  const rows = (variants.data ?? []) as VariantRow[];

  const idsBySource = new Map<string, number[]>();
  for (const row of rows) {
    const source = newestCheck(row.price_check ?? [])?.source;
    if (source) idsBySource.set(source, [...(idsBySource.get(source) ?? []), row.id]);
  }

  const points = new Map<number, PricePointRow[]>();
  await Promise.all(
    [...idsBySource].map(async ([source, ids]) => {
      const read = await client
        .from("variant")
        .select("id, price_point(source, effective_date, market_price_usd)")
        .in("id", ids)
        .eq("price_point.source", source)
        .order("effective_date", { referencedTable: "price_point", ascending: false })
        .limit(2, { referencedTable: "price_point" });
      if (read.error) throw read.error;
      for (const row of (read.data ?? []) as PointsRow[]) points.set(row.id, row.price_point ?? []);
    }),
  );

  const prices = new Map<number, RowPrice>();
  for (const id of cardIds) {
    const price = rowPrice(
      rows
        .filter((row) => row.product_id === id)
        .map((row) => ({
          finish: row.finish,
          language: row.language,
          graded: row.grade_company !== null,
          checks: row.price_check ?? [],
          points: points.get(row.id) ?? [],
        })),
    );
    if (price) prices.set(id, price);
  }
  return prices;
}
