/**
 * Edits and removes one holding (SCRUM-32). Each write applies only while the holding still has the
 * quantity, condition and cost the collector was shown, in one statement, so that a change made
 * meanwhile is never overwritten or removed.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Condition, Cost } from "./holding";

export type Shown = { quantity: number; condition: Condition | null; cost: Cost | null };

export type Target = { portfolioId: string; holdingId: string; shown: Shown };

/** The columns an edit writes. The cost columns are left out when the cost did not change. */
export type Edit = {
  quantity: number;
  condition: Condition | null;
  cost_usd?: number | null;
  cost_vnd?: number | null;
  cost_currency?: Cost["currency"] | null;
};

/** "changed": the holding is there but no longer as shown, or the write was refused. */
export type Written = "ok" | "changed" | "gone";

/** Throws with the database's code when something cannot be read or written. */
function failed(code: string | undefined): never {
  throw Object.assign(new Error("holding not saved"), { code });
}

type Filter = [column: string, operator: "eq" | "is", value: unknown];

function filters({ portfolioId, holdingId, shown }: Target): Filter[] {
  const { quantity, condition, cost } = shown;
  const costFilters: Filter[] =
    cost === null
      ? [["cost_currency", "is", null]]
      : [
          ["cost_currency", "eq", cost.currency],
          ["cost_usd", "eq", cost.usd],
          ["cost_vnd", "eq", cost.vnd],
        ];
  return [
    ["id", "eq", holdingId],
    ["portfolio_id", "eq", portfolioId],
    ["quantity", "eq", quantity],
    ["condition", condition === null ? "is" : "eq", condition],
    ...costFilters,
  ];
}

async function whyNothingMatched(supabase: SupabaseClient, target: Target): Promise<Written> {
  const { data, error } = await supabase
    .from("holding")
    .select("id")
    .eq("id", target.holdingId)
    .eq("portfolio_id", target.portfolioId)
    .maybeSingle();
  if (error) failed(error.code);
  return data ? "changed" : "gone";
}

export async function updateHolding(supabase: SupabaseClient, target: Target, edit: Edit): Promise<Written> {
  let query = supabase.from("holding").update(edit);
  for (const [column, operator, value] of filters(target)) query = query.filter(column, operator, value);
  const { data, error } = await query.select("id");
  if (error) failed(error.code);
  return data.length ? "ok" : whyNothingMatched(supabase, target);
}

export async function deleteHolding(supabase: SupabaseClient, target: Target): Promise<Written> {
  let query = supabase.from("holding").delete();
  for (const [column, operator, value] of filters(target)) query = query.filter(column, operator, value);
  const { data, error } = await query.select("id");
  if (error) failed(error.code);
  return data.length ? "ok" : whyNothingMatched(supabase, target);
}
