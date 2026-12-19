/** Reads one portfolio's holdings with the latest market price of each (SCRUM-31). */

import type { SupabaseClient } from "@supabase/supabase-js";
import { newestCheck, type PriceCheckRow, type PricePointRow } from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import type { Cost } from "./holding";

export type Holding = {
  id: string;
  cardId: number;
  cardName: string;
  cardNumber: string | null;
  setName: string;
  variant: string;
  condition: string | null;
  quantity: number;
  purchaseDate: string;
  /** Cost per unit as saved, or null. */
  cost: Cost | null;
  /** The collector's own price per unit, replacing the market price (SCRUM-36), or null. */
  override: Cost | null;
  /** The latest market price in USD, or null when the variant has none. */
  priceUsd: number | null;
};

type One<T> = T | T[] | null;
const one = <T>(value: One<T>): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

export type HoldingRow = {
  id: string;
  condition: string | null;
  quantity: number;
  purchase_date: string;
  cost_usd: number | string | null;
  cost_vnd: number | string | null;
  cost_currency: Currency | null;
  override_usd: number | string | null;
  override_vnd: number | string | null;
  override_currency: Currency | null;
  variant: One<{
    id: number;
    finish: string;
    language: string;
    grade_company: string | null;
    grade_value: number | string | null;
    price_check: PriceCheckRow[] | null;
    product: One<{ id: number; name: string; number: string | null; card_set: One<{ name: string }> }>;
  }>;
};

/** A saved amount: both currencies and the one entered, or nothing. */
function amount(usd: number | string | null, vnd: number | string | null, currency: Currency | null): Cost | null {
  return usd === null || vnd === null || currency === null ? null : { usd: Number(usd), vnd: Number(vnd), currency };
}

export function toHolding(row: HoldingRow, prices: Map<number, number>): Holding {
  const variant = one(row.variant);
  const product = variant && one(variant.product);
  if (!variant || !product) throw new Error("holding without its card");
  const grade =
    variant.grade_company && variant.grade_value !== null
      ? `${variant.grade_company} ${Number(variant.grade_value)}`
      : null;
  return {
    id: row.id,
    cardId: product.id,
    cardName: product.name,
    cardNumber: product.number,
    setName: one(product.card_set)?.name ?? "",
    variant: [variant.finish, variant.language, grade].filter(Boolean).join(" · "),
    condition: row.condition,
    quantity: row.quantity,
    purchaseDate: row.purchase_date,
    cost: amount(row.cost_usd, row.cost_vnd, row.cost_currency),
    override: amount(row.override_usd, row.override_vnd, row.override_currency),
    priceUsd: prices.get(variant.id) ?? null,
  };
}

/** The most rows one read returns (`max_rows`). */
const PAGE = 1000;
/** Variant ids in one price read, so that the address stays short. */
const BATCH = 200;

/**
 * The latest price of each variant that has one. As on the card page, only the source checked most
 * recently counts, and one point of it is read.
 */
async function latestPrices(supabase: SupabaseClient, rows: HoldingRow[]): Promise<Map<number, number>> {
  const idsBySource = new Map<string, Set<number>>();
  for (const row of rows) {
    const variant = one(row.variant);
    const source = variant && newestCheck(variant.price_check ?? [])?.source;
    if (variant && source) idsBySource.set(source, (idsBySource.get(source) ?? new Set()).add(variant.id));
  }

  const prices = new Map<number, number>();
  for (const [source, all] of idsBySource) {
    const ids = [...all];
    for (let from = 0; from < ids.length; from += BATCH) {
      const { data, error } = await supabase
        .from("variant")
        .select("id, price_point(source, effective_date, market_price_usd)")
        .in("id", ids.slice(from, from + BATCH))
        .eq("price_point.source", source)
        .order("effective_date", { referencedTable: "price_point", ascending: false })
        .limit(1, { referencedTable: "price_point" });
      if (error) throw new Error(`price read failed (${error.code})`);
      for (const row of data as { id: number; price_point: PricePointRow[] | null }[]) {
        const point = row.price_point?.[0];
        if (point) prices.set(row.id, Number(point.market_price_usd));
      }
    }
  }
  return prices;
}

/**
 * Every holding of one of the collector's portfolios, newest purchase first. Throws when anything
 * cannot be read, so that a list or total is never silently short.
 */
export async function listHoldings(supabase: SupabaseClient, portfolioId: string): Promise<Holding[]> {
  const rows: HoldingRow[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("holding")
      .select(
        "id, condition, quantity, purchase_date, cost_usd, cost_vnd, cost_currency, override_usd, override_vnd, override_currency, variant(id, finish, language, grade_company, grade_value, price_check(source, last_checked_on), product(id, name, number, card_set(name)))",
      )
      .eq("portfolio_id", portfolioId)
      .order("purchase_date", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`holding read failed (${error.code})`);
    rows.push(...(data as unknown as HoldingRow[]));
    if (data.length < PAGE) break;
  }
  const prices = await latestPrices(supabase, rows);
  return rows.map((row) => toHolding(row, prices));
}
