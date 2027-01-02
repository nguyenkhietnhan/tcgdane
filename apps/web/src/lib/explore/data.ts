/** What the Explore page reads (SCRUM-137). */

import type { CardSummary } from "@/lib/cards/card";
import { readAsVisitor, withUser } from "@/lib/db";
import { loadOffers } from "@/lib/search/row-prices";
import { imageSrc } from "@/lib/storage/keys";
import type { ExploreParams } from "./params";
import { exploreQuery, type Owned } from "./query";

type Row = {
  id: number;
  name: string;
  number: string | null;
  rarity: string | null;
  image_key: string | null;
  set_name: string;
  total_count: number | string;
};

export type Options = { sets: { id: number; name: string }[]; rarities: string[] };

export function loadOptions(): Promise<Options> {
  return readAsVisitor(async (query) => {
    const sets = await query<{ id: number; name: string }>(
      "select id, name from public.card_set order by release_date desc nulls last, name, id",
    );
    const rarities = await query<{ rarity: string }>(
      `select distinct rarity from public.product
        where type = 'card' and rarity is not null and lower(rarity) <> 'none' order by rarity`,
    );
    return { sets, rarities: rarities.map((row) => row.rarity) };
  });
}

/** How many of each card the collector owns over all portfolios, and which have a manual price. */
export async function loadOwned(userId: string): Promise<{ quantities: Map<number, number>; owned: NonNullable<Owned> }> {
  const rows = await withUser(userId, (query) =>
    query<{ product_id: number; quantity: number; manual: boolean }>(
      `select v.product_id, sum(h.quantity)::int as quantity, bool_or(h.override_currency is not null) as manual
         from public.holding h join public.variant v on v.id = h.variant_id
        group by v.product_id`,
    ),
  );
  return {
    quantities: new Map(rows.map((row) => [Number(row.product_id), row.quantity])),
    owned: {
      ids: rows.map((row) => Number(row.product_id)),
      manualIds: rows.filter((row) => row.manual).map((row) => Number(row.product_id)),
    },
  };
}

/** One page of matching cards with their prices, and how many match. */
export async function searchExplore(params: ExploreParams, owned: Owned): Promise<{ cards: CardSummary[]; total: number }> {
  const { text, values } = exploreQuery(params, owned);
  const rows = await readAsVisitor((query) => query<Row>(text, values));
  const offers = await loadOffers(rows.map((row) => Number(row.id)));
  return {
    total: rows.length > 0 ? Number(rows[0].total_count) : 0,
    cards: rows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      number: row.number,
      setName: row.set_name,
      rarity: row.rarity,
      imageUrl: imageSrc(row.image_key),
      ...(offers.get(Number(row.id)) ?? { price: null, printing: null }),
    })),
  };
}
