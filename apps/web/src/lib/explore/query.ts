/** The one query behind Explore (SCRUM-137). Reads only tables anyone may read. */

import { PAGE_SIZE, pageOffset } from "@/lib/browse/pagination";
import type { ExploreParams } from "./params";

/** The collector's own card ids, read under row-level security; null for a guest. */
export type Owned = { ids: number[]; manualIds: number[] } | null;

/** The price of the printing a tile shows: the first in row order that has one (lib/search/price.ts). */
const PRICED = `with priced as materialized (
  select distinct on (v.product_id) v.product_id, pp.market_price_usd as usd
    from public.variant v
    cross join lateral (
      select c.source from public.price_check c
       where c.variant_id = v.id order by c.last_checked_on desc, c.source limit 1) c
    cross join lateral (
      select market_price_usd from public.price_point
       where variant_id = v.id and source = c.source order by effective_date desc limit 1) pp
   order by v.product_id, (v.language <> 'en'), v.language,
     coalesce(array_position(array['Normal', 'Holofoil', 'Reverse Holofoil'], v.finish), 4), v.finish,
     (v.grade_company is not null)
)
`;

const NUMBER_ORDER = "substring(p.number from '^\\D*'), substring(p.number from '\\d+')::numeric nulls last, p.number";

const ORDER = {
  newest: `s.release_date desc nulls last, s.id, p.number is null, ${NUMBER_ORDER}`,
  name: "lower(p.name), s.release_date desc nulls last",
  number: `p.number is null, ${NUMBER_ORDER}, s.release_date desc nulls last`,
  "price-desc": "priced.usd desc nulls last, lower(p.name)",
  "price-asc": "priced.usd asc nulls last, lower(p.name)",
};

export function exploreQuery(params: ExploreParams, owned: Owned): { text: string; values: unknown[] } {
  const values: unknown[] = [];
  const bind = (value: unknown) => `$${values.push(value)}`;
  const where = ["p.type = 'card'"];

  // Every word must be in the name or the number; %, _ and \ are plain text.
  for (const word of params.q.split(/\s+/).filter(Boolean)) {
    const escaped = word.replace(/[\\%_]/g, "\\$&");
    const pattern = `'%' || public.search_text(${bind(escaped)}) || '%'`;
    where.push(
      `(public.search_text(p.name) like ${pattern} or lower(coalesce(p.number, '')) like ${pattern})`,
    );
  }
  if (params.set !== null) where.push(`p.set_id = ${bind(params.set)}`);
  if (params.rarity) where.push(`p.rarity = ${bind(params.rarity)}`);
  if (params.priced) where.push("priced.usd is not null");
  if (owned && params.owned) {
    const inList = `p.id = any(${bind(owned.ids)}::bigint[])`;
    where.push(params.owned === "yes" ? inList : `not ${inList}`);
  }
  if (owned && params.manual) where.push(`p.id = any(${bind(owned.manualIds)}::bigint[])`);

  // The prices are read only when a filter or the sort needs them.
  const priced = params.priced || params.sort.startsWith("price-");
  const text = `${priced ? PRICED : ""}select p.id, p.name, p.number, p.rarity, p.image_key, s.name as set_name,
       count(*) over () as total_count
  from public.product p
  join public.card_set s on s.id = p.set_id${priced ? "\n  left join priced on priced.product_id = p.id" : ""}
 where ${where.join("\n   and ")}
 order by ${ORDER[params.sort]}, p.id
 limit ${PAGE_SIZE} offset ${bind(pageOffset(params.page ?? 1))}`;
  return { text, values };
}
