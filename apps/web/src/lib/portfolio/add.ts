/** Saves a holding (SCRUM-31). The database function merges and writes in one step. */

import type { Query } from "@/lib/db";
import type { Condition, Cost } from "./holding";

export type NewHolding = {
  portfolioId: string;
  variantId: number;
  condition: Condition | null;
  quantity: number;
  purchaseDate: string;
  cost: Cost | null;
};

export type Added =
  | { status: "added" | "merged"; quantity: number }
  | { status: "gone" | "refused" | "too_many" };

export async function addHolding(query: Query, holding: NewHolding): Promise<Added> {
  const [row] = await query<{ result: Added }>(
    "select public.add_holding($1, $2, $3, $4, $5, $6, $7, $8) as result",
    [
      holding.portfolioId,
      holding.variantId,
      holding.condition,
      holding.quantity,
      holding.purchaseDate,
      holding.cost?.usd ?? null,
      holding.cost?.vnd ?? null,
      holding.cost?.currency ?? null,
    ],
  );
  return row.result;
}
