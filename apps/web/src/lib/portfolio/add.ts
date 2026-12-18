/**
 * Saves a holding (SCRUM-31). The database function merges and writes in one step; a database
 * without it (the hosted one until the migration is applied) is read, then written.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { type Condition, type Cost, QUANTITY_MAX } from "./holding";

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

/** PostgREST's code for a function the database does not have. */
const NO_FUNCTION = "PGRST202";
/** Tries of the two-step merge. */
const ATTEMPTS = 3;

/** Throws with the database's code when something cannot be read or written. */
function failed(code: string | undefined): never {
  throw Object.assign(new Error("holding not saved"), { code });
}

export async function addHolding(supabase: SupabaseClient, holding: NewHolding): Promise<Added> {
  const { data, error } = await supabase.rpc("add_holding", {
    p_portfolio_id: holding.portfolioId,
    p_variant_id: holding.variantId,
    p_condition: holding.condition,
    p_quantity: holding.quantity,
    p_purchase_date: holding.purchaseDate,
    p_cost_usd: holding.cost?.usd ?? null,
    p_cost_vnd: holding.cost?.vnd ?? null,
    p_cost_currency: holding.cost?.currency ?? null,
  });
  if (!error) return data as Added;
  if (error.code !== NO_FUNCTION) failed(error.code);
  return addInTwoSteps(supabase, holding);
}

/** Two first saves at the same moment can leave two matching rows here, which is accepted. */
async function addInTwoSteps(supabase: SupabaseClient, holding: NewHolding): Promise<Added> {
  const portfolio = await supabase.from("portfolio").select("id").eq("id", holding.portfolioId);
  if (portfolio.error) failed(portfolio.error.code);
  if (portfolio.data.length === 0) return { status: "gone" };

  const { cost, condition } = holding;
  // The quantity is raised only while it is still the one read; a save in between means reading again.
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    let query = supabase
      .from("holding")
      .select("id, quantity")
      .eq("portfolio_id", holding.portfolioId)
      .eq("variant_id", holding.variantId)
      .eq("purchase_date", holding.purchaseDate)
      .is("override_currency", null);
    query = condition === null ? query.is("condition", null) : query.eq("condition", condition);
    query =
      cost === null
        ? query.is("cost_currency", null)
        : query
            .eq("cost_currency", cost.currency)
            .eq(cost.currency === "USD" ? "cost_usd" : "cost_vnd", cost.currency === "USD" ? cost.usd : cost.vnd);
    const match = await query.order("created_at").order("id").limit(1);
    if (match.error) failed(match.error.code);

    const [existing] = match.data as { id: string; quantity: number }[];
    if (!existing) return insertHolding(supabase, holding);

    const quantity = existing.quantity + holding.quantity;
    if (quantity > QUANTITY_MAX) return { status: "too_many" };
    const update = await supabase
      .from("holding")
      .update({ quantity })
      .eq("id", existing.id)
      .eq("quantity", existing.quantity)
      .select("id");
    if (update.error) failed(update.error.code);
    if (update.data.length) return { status: "merged", quantity };
  }
  // Nothing was written: refused by row-level security, or the holding kept changing.
  return { status: "refused" };
}

async function insertHolding(supabase: SupabaseClient, holding: NewHolding): Promise<Added> {
  const { cost, condition } = holding;
  const insert = await supabase.from("holding").insert({
    portfolio_id: holding.portfolioId,
    variant_id: holding.variantId,
    condition,
    quantity: holding.quantity,
    purchase_date: holding.purchaseDate,
    cost_usd: cost?.usd ?? null,
    cost_vnd: cost?.vnd ?? null,
    cost_currency: cost?.currency ?? null,
  });
  if (insert.error) failed(insert.error.code);
  return { status: "added", quantity: holding.quantity };
}
