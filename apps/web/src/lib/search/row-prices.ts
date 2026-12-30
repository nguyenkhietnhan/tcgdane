// Reads the prices of the cards in one search answer (P-05).

import {
  newestCheck,
  previousDay,
  type PriceCheckRow,
  type PricePointRow,
  type PriceRunRow,
} from "@/lib/browse/history";
import { readAsVisitor } from "@/lib/db";
import { cardOffer } from "@/lib/search/price";
import type { RowPrice } from "@/lib/search/query";

type VariantRow = {
  id: number;
  product_id: number;
  finish: string;
  language: string;
  grade_company: string | null;
  price_check: PriceCheckRow[] | null;
};

type PointRow = PricePointRow & { id: number };

const VARIANT_SQL = `
  select v.id, v.product_id, v.finish, v.language, v.grade_company,
    coalesce((
      select json_agg(json_build_object('source', c.source, 'last_checked_on', c.last_checked_on))
        from public.price_check c where c.variant_id = v.id), '[]') as price_check
  from public.variant v
  where v.product_id = any($1)`;

// The two newest points of each variant from the source chosen for it.
const POINT_SQL = `
  select w.id, p.source, p.effective_date, p.market_price_usd
  from unnest($1::bigint[], $2::text[]) as w(id, source)
  cross join lateral (
    select source, effective_date, market_price_usd from public.price_point
     where variant_id = w.id and source = w.source
     order by effective_date desc limit 2
  ) p`;

// Each source's first recorded run day, and which of the days asked about are recorded (SCRUM-150).
const RUN_SQL = `
  select source, min(data_date) as data_date from public.price_run where source = any($1) group by source
  union
  select source, data_date from public.price_run where source = any($1) and data_date = any($2::date[])`;

type Offer = ReturnType<typeof cardOffer>;

/**
 * What a card tile shows and adds, by card id (SCRUM-136). Only the two newest points of each
 * variant's chosen source are read: they hold the current price and the one a day earlier.
 * Throws when a read fails.
 */
export async function loadOffers(cardIds: number[]): Promise<Map<number, Offer>> {
  const { rows, pointRows, runs } = await readAsVisitor(async (query) => {
    const rows = await query<VariantRow>(VARIANT_SQL, [cardIds]);
    const wanted = rows.flatMap((row) => {
      const check = newestCheck(row.price_check ?? []);
      return check ? [{ id: row.id, source: check.source, previous: previousDay(check.last_checked_on) }] : [];
    });
    const pointRows = await query<PointRow>(POINT_SQL, [wanted.map((w) => w.id), wanted.map((w) => w.source)]);
    const runs = await query<PriceRunRow>(RUN_SQL, [
      [...new Set(wanted.map((w) => w.source))],
      [...new Set(wanted.map((w) => w.previous))],
    ]);
    return { rows, pointRows, runs };
  });

  const points = new Map<number, PricePointRow[]>();
  for (const { id, ...point } of pointRows) points.set(id, [...(points.get(id) ?? []), point]);

  const offers = new Map<number, Offer>();
  for (const id of cardIds) {
    offers.set(
      id,
      cardOffer(
        rows
          .filter((row) => Number(row.product_id) === id)
          .map((row) => ({
            id: Number(row.id),
            finish: row.finish,
            language: row.language,
            graded: row.grade_company !== null,
            checks: row.price_check ?? [],
            points: points.get(row.id) ?? [],
            runs,
          })),
      ),
    );
  }
  return offers;
}

/** The row price of each card that has one, by card id (P-05). Throws when a read fails. */
export async function loadRowPrices(cardIds: number[]): Promise<Map<number, RowPrice>> {
  const prices = new Map<number, RowPrice>();
  for (const [id, { price }] of await loadOffers(cardIds)) {
    if (price) prices.set(id, { finish: price.finish, usd: price.usd, previousUsd: price.previousUsd });
  }
  return prices;
}
