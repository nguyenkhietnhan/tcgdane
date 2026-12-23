/** Reads one portfolio's holdings with the latest market price of each (SCRUM-31). */

import { newestCheck, type PriceCheckRow } from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import type { Query } from "@/lib/db";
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

/**
 * The latest price of each variant that has one. As on the card page, only the source checked most
 * recently counts, and one point of it is read.
 */
async function latestPrices(query: Query, rows: HoldingRow[]): Promise<Map<number, number>> {
  const idsBySource = new Map<string, Set<number>>();
  for (const row of rows) {
    const variant = one(row.variant);
    const source = variant && newestCheck(variant.price_check ?? [])?.source;
    if (variant && source) idsBySource.set(source, (idsBySource.get(source) ?? new Set()).add(variant.id));
  }

  const prices = new Map<number, number>();
  for (const [source, ids] of idsBySource) {
    const points = await query<{ variant_id: number; market_price_usd: number }>(
      `select distinct on (variant_id) variant_id, market_price_usd
         from public.price_point
        where source = $1 and variant_id = any($2::bigint[])
        order by variant_id, effective_date desc`,
      [source, [...ids]],
    );
    for (const point of points) prices.set(point.variant_id, Number(point.market_price_usd));
  }
  return prices;
}

/**
 * Every holding of one of the collector's portfolios, newest purchase first. Throws when anything
 * cannot be read, so that a list or total is never silently short.
 */
export async function listHoldings(query: Query, portfolioId: string): Promise<Holding[]> {
  const rows = await query<HoldingRow>(
    `select h.id, h.condition, h.quantity, h.purchase_date, h.cost_usd, h.cost_vnd, h.cost_currency,
            h.override_usd, h.override_vnd, h.override_currency,
            json_build_object(
              'id', v.id, 'finish', v.finish, 'language', v.language,
              'grade_company', v.grade_company, 'grade_value', v.grade_value,
              'price_check', (select coalesce(json_agg(json_build_object(
                                'source', c.source, 'last_checked_on', c.last_checked_on)), '[]'::json)
                                from public.price_check c where c.variant_id = v.id),
              'product', json_build_object('id', p.id, 'name', p.name, 'number', p.number,
                                           'card_set', json_build_object('name', s.name))
            ) as variant
       from public.holding h
       join public.variant v on v.id = h.variant_id
       join public.product p on p.id = v.product_id
       join public.card_set s on s.id = p.set_id
      where h.portfolio_id = $1
      order by h.purchase_date desc, h.created_at desc, h.id`,
    [portfolioId],
  );
  const prices = await latestPrices(query, rows);
  return rows.map((row) => toHolding(row, prices));
}
